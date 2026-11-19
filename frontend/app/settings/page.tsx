"use client"

import { useState } from "react"
import Link from "next/link"
import { AppLayout } from "@/components/layout/app-layout"
import { Breadcrumbs } from "@/components/ui/breadcrumbs"
import { Button } from "@/components/ui/button"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { useToast } from "@/components/ui/toast"
import {
  Building2,
  User,
  ShieldCheck,
  Key,
  Bell,
  Upload,
  Lock,
  Smartphone,
  Laptop,
} from "lucide-react"

export default function SettingsHubPage() {
  const { toast, success, error: toastError, warning, info } = useToast()

  // Org Settings State
  const [org, setOrg] = useState({
    name: "ACME Technologies Private Limited",
    gstin: "27AABCU9603R1ZM",
    email: "corporate@acmetech.com",
    mobile: "9876543210",
    address: "Plot 42, MIDC Industrial Area, Andheri East",
    city: "Mumbai",
    state: "Maharashtra",
    pincode: "400093",
  })

  // Account State
  const [userProfile, setUserProfile] = useState({
    name: "Chandrayee Singh",
    email: "chandrayee@acmetech.com",
    mobile: "9876543210",
  })

  const [mfaEnabled, setMfaEnabled] = useState(true)

  const handleSaveOrg = (e: React.FormEvent) => {
    e.preventDefault()
    toast("success", "Organisation Saved", "Corporate profile updated.")
  }

  const handleSaveAccount = (e: React.FormEvent) => {
    e.preventDefault()
    toast("success", "Account Updated", "Profile preferences saved.")
  }

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        <Breadcrumbs items={[{ label: "Settings" }]} />

        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Platform Settings</h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage your legal entity profile, tax registration, security keys, and account preferences.
          </p>
        </div>

        <Tabs defaultValue="org" className="space-y-4">
          <TabsList className="bg-white border border-slate-200 p-1 rounded-xl">
            <TabsTrigger value="org">Organisation Profile</TabsTrigger>
            <TabsTrigger value="account">Account & Security</TabsTrigger>
            <TabsTrigger value="sessions">Active Sessions</TabsTrigger>
          </TabsList>

          {/* TAB 1: ORGANISATION PROFILE */}
          <TabsContent value="org">
            <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm space-y-6">
              <div className="flex items-center justify-between pb-4 border-b">
                <div>
                  <h2 className="text-base font-bold text-slate-900">Organisation Details</h2>
                  <p className="text-xs text-slate-500">Government GST registered legal entity details.</p>
                </div>
                <div className="w-12 h-12 bg-blue-50 border rounded-xl flex items-center justify-center font-bold text-blue-600">
                  ACME
                </div>
              </div>

              <form onSubmit={handleSaveOrg} className="space-y-4 text-xs">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-semibold text-slate-700 uppercase mb-1">Company Legal Name</label>
                    <input
                      type="text"
                      value={org.name}
                      onChange={(e) => setOrg({ ...org, name: e.target.value })}
                      className="w-full px-3 py-2 border rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 uppercase mb-1">Primary GSTIN</label>
                    <input
                      type="text"
                      value={org.gstin}
                      onChange={(e) => setOrg({ ...org, gstin: e.target.value })}
                      className="w-full px-3 py-2 border rounded-lg font-mono font-bold uppercase"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 uppercase mb-1">Corporate Email</label>
                    <input
                      type="email"
                      value={org.email}
                      onChange={(e) => setOrg({ ...org, email: e.target.value })}
                      className="w-full px-3 py-2 border rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 uppercase mb-1">Registered Phone</label>
                    <input
                      type="tel"
                      value={org.mobile}
                      onChange={(e) => setOrg({ ...org, mobile: e.target.value })}
                      className="w-full px-3 py-2 border rounded-lg"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 uppercase mb-1">Registered Address</label>
                  <input
                    type="text"
                    value={org.address}
                    onChange={(e) => setOrg({ ...org, address: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg"
                  />
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 uppercase mb-1">City</label>
                    <input
                      type="text"
                      value={org.city}
                      onChange={(e) => setOrg({ ...org, city: e.target.value })}
                      className="w-full px-3 py-2 border rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 uppercase mb-1">State</label>
                    <input
                      type="text"
                      value={org.state}
                      onChange={(e) => setOrg({ ...org, state: e.target.value })}
                      className="w-full px-3 py-2 border rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 uppercase mb-1">PIN Code</label>
                    <input
                      type="text"
                      value={org.pincode}
                      onChange={(e) => setOrg({ ...org, pincode: e.target.value })}
                      className="w-full px-3 py-2 border rounded-lg"
                    />
                  </div>
                </div>

                <div className="pt-4 border-t flex justify-end">
                  <Button type="submit" size="sm" className="bg-blue-600 text-white font-semibold px-6">
                    Save Changes
                  </Button>
                </div>
              </form>
            </div>
          </TabsContent>

          {/* TAB 2: ACCOUNT & SECURITY */}
          <TabsContent value="account">
            <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm space-y-6">
              <div>
                <h2 className="text-base font-bold text-slate-900">Personal Account Profile</h2>
                <p className="text-xs text-slate-500">Your user profile and security credentials.</p>
              </div>

              <form onSubmit={handleSaveAccount} className="space-y-4 text-xs">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block font-semibold text-slate-700 uppercase mb-1">Full Name</label>
                    <input
                      type="text"
                      value={userProfile.name}
                      onChange={(e) => setUserProfile({ ...userProfile, name: e.target.value })}
                      className="w-full px-3 py-2 border rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 uppercase mb-1">Work Email</label>
                    <input
                      type="email"
                      value={userProfile.email}
                      onChange={(e) => setUserProfile({ ...userProfile, email: e.target.value })}
                      className="w-full px-3 py-2 border rounded-lg"
                    />
                  </div>
                </div>

                <div className="p-4 bg-slate-50 border rounded-xl flex items-center justify-between">
                  <div>
                    <p className="font-bold text-slate-800">Two-Factor Authentication (2FA)</p>
                    <p className="text-slate-500 text-[11px]">Require OTP verification upon signing in from unrecognized browsers.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setMfaEnabled(!mfaEnabled)
                      toast("info", mfaEnabled ? "2FA Disabled" : "2FA Enabled")
                    }}
                    className={`px-3 py-1 text-xs font-bold rounded-full ${
                      mfaEnabled ? "bg-emerald-600 text-white" : "bg-slate-200 text-slate-600"
                    }`}
                  >
                    {mfaEnabled ? "ENABLED" : "DISABLED"}
                  </button>
                </div>

                <div className="pt-4 border-t flex justify-end">
                  <Button type="submit" size="sm" className="bg-blue-600 text-white font-semibold px-6">
                    Update Profile
                  </Button>
                </div>
              </form>
            </div>
          </TabsContent>

          {/* TAB 3: SESSIONS */}
          <TabsContent value="sessions">
            <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm space-y-4 text-xs">
              <h2 className="text-base font-bold text-slate-900">Active Login Sessions</h2>
              <div className="space-y-3">
                <div className="p-4 border rounded-xl flex items-center justify-between bg-slate-50">
                  <div className="flex items-center gap-3">
                    <Laptop className="w-5 h-5 text-blue-600" />
                    <div>
                      <p className="font-bold text-slate-800">Chrome on macOS (Current Session)</p>
                      <p className="text-slate-500 text-[11px]">IP: 103.21.244.15 · Mumbai, India · Active Now</p>
                    </div>
                  </div>
                  <span className="text-emerald-700 font-bold bg-emerald-100 px-2 py-0.5 rounded text-[11px]">
                    Current
                  </span>
                </div>

                <div className="p-4 border rounded-xl flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Smartphone className="w-5 h-5 text-slate-500" />
                    <div>
                      <p className="font-bold text-slate-800">Safari on iPhone 15 Pro</p>
                      <p className="text-slate-500 text-[11px]">IP: 49.36.120.88 · Bengaluru, India · 2 days ago</p>
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => toast("info", "Session Revoked")}
                    className="text-xs text-red-600"
                  >
                    Revoke
                  </Button>
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </AppLayout>
  )
}
