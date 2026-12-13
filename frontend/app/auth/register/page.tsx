"use client"
import { useState } from "react"
import { useRouter,useSearchParams } from "next/navigation"
import Link from "next/link"
import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { PasswordInput } from "@/components/forms/password-input"
import { cn } from "@/lib/utils"
import { Building2, Users, Code, Check } from "lucide-react"
import { apiRequest } from "@/lib/api"

type AccountType = "business" | "accountant" | "developer"

const accountTypes = [
  {
    type: "business" as AccountType,
    icon: Building2,
    title: "Business Owner",
    description: "Generate e-invoices and manage GST compliance for your company",
    features: ["Invoice drafts and records", "GSTIN management", "E-Way Bill draft preparation"],
    color: "blue",
  },
  {
    type: "accountant" as AccountType,
    icon: Users,
    title: "Accountant / CA Firm",
    description: "Manage GST compliance for multiple client businesses",
    features: ["Client consent invitations", "Invoice-backed return drafts", "Client access management"],
    color: "green",
  },
  {
    type: "developer" as AccountType,
    icon: Code,
    title: "Developer / Integrator",
    description: "Integrate GST and e-invoice APIs into your software product",
    features: ["Scoped read-only API keys", "GSTIN and invoice endpoints", "Request logs and analytics"],
    color: "purple",
  },
]

const colorMap = {
  blue: { border: "border-blue-500", bg: "bg-blue-50", icon: "bg-blue-100 text-blue-600", badge: "bg-blue-500" },
  green: { border: "border-green-500", bg: "bg-green-50", icon: "bg-green-100 text-green-600", badge: "bg-green-500" },
  purple: { border: "border-purple-500", bg: "bg-purple-50", icon: "bg-purple-100 text-purple-600", badge: "bg-purple-500" },
}

const INDIAN_STATES = [
  {value:"01",label:"Jammu and Kashmir"},{value:"02",label:"Himachal Pradesh"},{value:"03",label:"Punjab"},{value:"04",label:"Chandigarh"},{value:"05",label:"Uttarakhand"},{value:"06",label:"Haryana"},{value:"07",label:"Delhi"},{value:"08",label:"Rajasthan"},{value:"09",label:"Uttar Pradesh"},{value:"10",label:"Bihar"},{value:"11",label:"Sikkim"},{value:"12",label:"Arunachal Pradesh"},{value:"13",label:"Nagaland"},{value:"14",label:"Manipur"},{value:"15",label:"Mizoram"},{value:"16",label:"Tripura"},{value:"17",label:"Meghalaya"},{value:"18",label:"Assam"},{value:"19",label:"West Bengal"},{value:"20",label:"Jharkhand"},{value:"21",label:"Odisha"},{value:"22",label:"Chhattisgarh"},{value:"23",label:"Madhya Pradesh"},{value:"24",label:"Gujarat"},{value:"26",label:"Dadra and Nagar Haveli and Daman and Diu"},{value:"27",label:"Maharashtra"},{value:"29",label:"Karnataka"},{value:"30",label:"Goa"},{value:"31",label:"Lakshadweep"},{value:"32",label:"Kerala"},{value:"33",label:"Tamil Nadu"},{value:"34",label:"Puducherry"},{value:"35",label:"Andaman and Nicobar Islands"},{value:"36",label:"Telangana"},{value:"37",label:"Andhra Pradesh"},{value:"38",label:"Ladakh"}
]

export default function RegisterPage() {
  const router = useRouter()
  const [step, setStep] = useState(1)
  const [selectedType, setSelectedType] = useState<AccountType | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [form, setForm] = useState({
    fullName: "", email: "", mobile: "", companyName: "",
    state: "", gstin: "", password: "", confirmPassword: "",
    terms: false, privacy: false,
  })

  const handleTypeSelect = (type: AccountType) => {
    setSelectedType(type)
  }

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedType) return
    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.")
      return
    }
    if (form.password.length < 12) {
      setError("Password must contain at least 12 characters.")
      return
    }
    setError("")
    setLoading(true)
    try {
      const response = await apiRequest<{ success: true; message: string; emailDelivery: string }>("/api/auth/register", {
        method: "POST",
        body: {
          fullName: form.fullName,
          email: form.email,
          mobile: form.mobile,
          password: form.password,
          workspaceType: selectedType,
          organizationName: form.companyName,
          stateCode: form.state,
          gstin: form.gstin || undefined,
          termsAccepted: form.terms,
          privacyAccepted: form.privacy,
        },
      })
      router.push(`/auth/verify-email?email=${encodeURIComponent(form.email)}&notice=${encodeURIComponent(response.message)}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to create account.")
    } finally {
      setLoading(false)
    }
  }

  if (step === 1) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
        <div className="w-full max-w-2xl">
          <div className="text-center mb-8">
            <Link href="/" className="inline-flex items-center gap-2 mb-6">
              <div className="w-9 h-9 bg-[#1E3A5F] rounded-lg flex items-center justify-center">
                <span className="text-white font-black">IA</span>
              </div>
              <span className="font-bold text-gray-900">IAPFSAI GST Cloud</span>
            </Link>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Create your account</h1>
            <p className="text-gray-500">What best describes you?</p>
            <div className="flex items-center justify-center gap-2 mt-3">
              <div className="w-6 h-1.5 bg-blue-600 rounded-full" />
              <div className="w-6 h-1.5 bg-gray-200 rounded-full" />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
            {accountTypes.map((at) => {
              const isSelected = selectedType === at.type
              const c = colorMap[at.color as keyof typeof colorMap]
              return (
                <button
                  key={at.type}
                  onClick={() => handleTypeSelect(at.type)}
                  className={cn(
                    "relative text-left p-5 rounded-2xl border-2 transition-all duration-150",
                    isSelected ? `${c.border} ${c.bg} shadow-sm` : "border-gray-200 bg-white hover:border-gray-300"
                  )}
                >
                  {isSelected && (
                    <div className={cn("absolute top-3 right-3 w-5 h-5 rounded-full flex items-center justify-center", c.badge)}>
                      <Check className="w-3 h-3 text-white" />
                    </div>
                  )}
                  <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center mb-3", c.icon)}>
                    <at.icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-sm font-semibold text-gray-900 mb-1">{at.title}</h3>
                  <p className="text-xs text-gray-500 leading-relaxed mb-3">{at.description}</p>
                  <ul className="space-y-1">
                    {at.features.map((f) => (
                      <li key={f} className="flex items-center gap-1.5 text-xs text-gray-600">
                        <span className="w-1 h-1 rounded-full bg-gray-400 shrink-0" />
                        {f}
                      </li>
                    ))}
                  </ul>
                </button>
              )
            })}
          </div>

          {/* Admin card — invite only */}
          <div className="p-4 rounded-xl border-2 border-dashed border-gray-200 text-center opacity-60 mb-6">
            <p className="text-sm font-medium text-gray-500">🔒 Platform Admin</p>
            <p className="text-xs text-gray-400 mt-0.5">Created only by an authorized platform operator. Public self-registration is disabled.</p>
          </div>

          <Button
            className="w-full"
            disabled={!selectedType}
            onClick={() => setStep(2)}
          >
            Continue
          </Button>
          <p className="text-center text-sm text-gray-500 mt-4">
            Already have an account?{" "}
            <Link href="/auth/login" className="text-blue-600 hover:text-blue-700 font-medium">Sign in</Link>
          </p>
        </div>
      </div>
    )
  }

  // Step 2 — Details form
  const typeLabel = accountTypes.find((a) => a.type === selectedType)?.title ?? ""

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
      <div className="w-full max-w-lg">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 mb-6">
            <div className="w-9 h-9 bg-[#1E3A5F] rounded-lg flex items-center justify-center">
              <span className="text-white font-black">IA</span>
            </div>
            <span className="font-bold text-gray-900">IAPFSAI GST Cloud</span>
          </Link>
          <div className="flex items-center justify-center gap-2 mb-4">
            <div className="w-6 h-1.5 bg-blue-200 rounded-full" />
            <div className="w-6 h-1.5 bg-blue-600 rounded-full" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-1">Your details</h1>
          <p className="text-sm text-gray-500">
            Setting up as: <span className="font-medium text-gray-700">{typeLabel}</span>
            <button onClick={() => setStep(1)} className="ml-2 text-blue-600 hover:text-blue-700 text-xs underline">
              Change
            </button>
          </p>
        </div>

        <form onSubmit={handleRegister} className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 space-y-4">
          {error && <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}
          <div className="grid grid-cols-2 gap-4">
            <Input label="Full Name" required value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })} placeholder="Priya Sharma" />
            <Input label="Work Email" type="email" required value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="priya@company.com" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input label="Mobile" type="tel" required value={form.mobile}
              onChange={(e) => setForm({ ...form, mobile: e.target.value })} placeholder="9876543210" />
            <Input
              label={selectedType === "accountant" ? "Firm Name" : selectedType === "developer" ? "Company / App Name" : "Company Name"}
              required value={form.companyName}
              onChange={(e) => setForm({ ...form, companyName: e.target.value })}
              placeholder={selectedType === "accountant" ? "Sharma & Associates" : "ACME Pvt Ltd"}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Select
              label="State"
              required
              value={form.state}
              onChange={(e) => setForm({ ...form, state: e.target.value })}
              options={[{ value: "", label: "Select state" }, ...INDIAN_STATES]}
            />
            {selectedType !== "developer" && (
              <Input label="GSTIN (optional)" value={form.gstin}
                onChange={(e) => setForm({ ...form, gstin: e.target.value })}
                placeholder="27AABCU9603R1ZM"
                hint="You can add this later" />
            )}
          </div>

          <PasswordInput label="Password" required showStrength value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="Create a strong password" />

          <PasswordInput label="Confirm Password" required value={form.confirmPassword}
            onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
            placeholder="Repeat the password"
            error={form.confirmPassword && form.confirmPassword !== form.password ? "Passwords do not match" : ""} />

          <div className="space-y-2 pt-1">
            <label className="flex items-start gap-2 cursor-pointer">
              <input type="checkbox" required checked={form.terms}
                onChange={(e) => setForm({ ...form, terms: e.target.checked })}
                className="rounded border-gray-300 text-blue-600 mt-0.5 shrink-0" />
              <span className="text-sm text-gray-600">
                I agree to the{" "}
                <Link href="/terms" className="text-blue-600 hover:underline">Terms of Service</Link>
              </span>
            </label>
            <label className="flex items-start gap-2 cursor-pointer">
              <input type="checkbox" required checked={form.privacy}
                onChange={(e) => setForm({ ...form, privacy: e.target.checked })}
                className="rounded border-gray-300 text-blue-600 mt-0.5 shrink-0" />
              <span className="text-sm text-gray-600">
                I agree to the{" "}
                <Link href="/privacy" className="text-blue-600 hover:underline">Privacy Policy</Link>
              </span>
            </label>
          </div>

          <Button type="submit" className="w-full" loading={loading}>
            Create Account
          </Button>
        </form>

        <p className="text-center text-sm text-gray-500 mt-4">
          Already have an account?{" "}
          <Link href="/auth/login" className="text-blue-600 hover:text-blue-700 font-medium">Sign in</Link>
        </p>
      </div>
    </div>
  )
}
