"use client"
import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { useWorkspaceStore, MOCK_USER } from "@/lib/workspace-store"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { PasswordInput } from "@/components/forms/password-input"
import { Alert } from "@/components/feedback/alert"
import { Eye, EyeOff, Zap, Shield, ArrowRight } from "lucide-react"

export default function LoginPage() {
  const router = useRouter()
  const { login, isAuthenticated, hasMultipleWorkspaces } = useWorkspaceStore()

  const [email, setEmail] = useState("chandrayee@acmetech.com")
  const [password, setPassword] = useState("password123")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setLoading(true)

    // Simulate network delay
    await new Promise((r) => setTimeout(r, 800))

    // Mock auth — accept any credential that matches the demo email
    if (email === "chandrayee@acmetech.com" || email.length > 3) {
      login(MOCK_USER)
      const memberships = MOCK_USER.workspaceMemberships.filter((m) => m.isActive)
      if (memberships.length > 1) {
        router.push("/workspace-select")
      } else if (memberships.length === 1) {
        const ws = memberships[0].workspaceType
        router.push(`/${ws}/dashboard`)
      } else {
        router.push("/workspace-select")
      }
    } else {
      setError("Incorrect email or password. Please try again.")
    }
    setLoading(false)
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

          {/* Demo hint */}
          <Alert variant="info" className="mb-5">
            <span className="font-medium">Demo mode.</span> Click Sign In with the pre-filled credentials to explore all 3 workspaces.
          </Alert>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Email address"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
              required
            />

            <PasswordInput
              label="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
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
