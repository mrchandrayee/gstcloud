"use client"
import { useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"
import { useWorkspaceStore } from "@/lib/workspace-store"
import { apiRequest, type ApiMeResponse } from "@/lib/api"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { PasswordInput } from "@/components/forms/password-input"
import { Alert } from "@/components/feedback/alert"
import { Eye, EyeOff, Zap, Shield, ArrowRight } from "lucide-react"

export default function LoginPage() {
  const router = useRouter()
  const params = useSearchParams()
  const nextPath = params.get("next")
  const { login } = useWorkspaceStore()

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setLoading(true)
    try {
      await apiRequest<{ success: true }>("/api/auth/login", { method: "POST", body: { email, password } })
      const session = await apiRequest<ApiMeResponse>("/api/me")
      login({
        id: session.user.id,
        name: session.user.full_name,
        email: session.user.email,
        mobile: session.user.mobile,
        createdAt: session.user.created_at,
        workspaceMemberships: session.memberships.map((membership) => ({
          id: membership.membership_id,
          workspaceType: membership.workspace_type,
          organizationId: membership.organization_id,
          organizationName: membership.organization_name,
          role: membership.role,
          plan: membership.plan,
          isActive: true,
          joinedAt: membership.created_at,
        })),
      })
      const memberships = session.memberships
      if (nextPath && nextPath.startsWith("/") && !nextPath.startsWith("//")) router.push(nextPath)
      else if (memberships.length > 1) router.push("/workspace-select")
      else if (memberships.length === 1) router.push(`/${memberships[0].workspace_type}/dashboard`)
      else setError("Your account has no active workspace. Contact your organization administrator.")
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to sign in.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex">
      {/* Left panel */}
      <div className="hidden lg:flex lg:w-[55%] bg-[#1E3A5F] flex-col justify-between p-12 relative overflow-hidden">
        {/* Background pattern */}
        <div className="absolute inset-0 opacity-5">
          <div className="absolute top-20 left-20 w-96 h-96 rounded-full bg-blue-400 blur-3xl" />
          <div className="absolute bottom-20 right-20 w-64 h-64 rounded-full bg-blue-300 blur-3xl" />
        </div>

        <div className="relative z-10">
          {/* Logo */}
          <div className="flex items-center gap-3 mb-12">
            <div className="w-10 h-10 bg-white/15 backdrop-blur rounded-xl flex items-center justify-center">
              <span className="text-white font-black text-lg">IA</span>
            </div>
            <div>
              <p className="text-white font-bold text-lg leading-none">IAPFSAI</p>
              <p className="text-blue-200 text-sm">GST Cloud</p>
            </div>
          </div>

          {/* Headline */}
          <h1 className="text-4xl font-bold text-white leading-tight mb-4">
            GST Infrastructure<br />for Modern India
          </h1>
          <p className="text-blue-200 text-lg mb-10">
            E-Invoicing, API integration, and compliance management — all in one platform.
          </p>

          {/* Feature points */}
          <div className="space-y-4">
            {[
              { icon: Zap, text: "Generate e-invoices with IRN in under 2 seconds" },
              { icon: ArrowRight, text: "REST APIs for seamless ERP and software integration" },
              { icon: Shield, text: "Trusted by 1,000+ businesses across India" },
            ].map((f, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="w-8 h-8 bg-white/10 rounded-lg flex items-center justify-center shrink-0">
                  <f.icon className="w-4 h-4 text-blue-200" />
                </div>
                <p className="text-blue-100">{f.text}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Testimonial */}
        <div className="relative z-10 bg-white/10 backdrop-blur rounded-2xl p-5">
          <p className="text-white italic text-sm leading-relaxed">
            &ldquo;IAPFSAI GST Cloud cut our invoice processing from 2 days to 2 minutes. The API integration was seamless.&rdquo;
          </p>
          <div className="flex items-center gap-3 mt-3">
            <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center text-white text-xs font-bold">
              RM
            </div>
            <div>
              <p className="text-white text-sm font-semibold">Rajesh Mehta</p>
              <p className="text-blue-200 text-xs">CFO, Global Traders Pvt Ltd</p>
            </div>
          </div>
        </div>
      </div>

      {/* Right panel — login form */}
      <div className="flex-1 flex items-center justify-center p-8 bg-white">
        <div className="w-full max-w-sm">
          {/* Mobile logo */}
          <div className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="w-8 h-8 bg-[#1E3A5F] rounded-lg flex items-center justify-center">
              <span className="text-white font-black text-sm">IA</span>
            </div>
            <span className="font-bold text-gray-900">IAPFSAI GST Cloud</span>
          </div>

          <h2 className="text-2xl font-bold text-gray-900 mb-1">Welcome back</h2>
          <p className="text-sm text-gray-500 mb-6">
            Don&apos;t have an account?{" "}
            <Link href="/auth/register" className="text-blue-600 hover:text-blue-700 font-medium">
              Create one free
            </Link>
          </p>

          {error && <Alert variant="error" className="mb-4">{error}</Alert>}

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Email address"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com" autoComplete="email"
              required
            />

            <PasswordInput
              label="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
            />

            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" className="rounded border-gray-300 text-blue-600" />
                <span className="text-gray-600">Remember me</span>
              </label>
              <Link href="/auth/forgot-password" className="text-blue-600 hover:text-blue-700 font-medium">
                Forgot password?
              </Link>
            </div>

            <Button type="submit" className="w-full" loading={loading}>
              Sign In
            </Button>
          </form>
        </div>
      </div>
    </div>
  )
}
