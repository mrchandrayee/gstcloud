// Root page — authenticated users get redirected to their workspace
// Unauthenticated users see the marketing landing page (imported inline)
"use client"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useWorkspaceStore } from "@/lib/workspace-store"

// Import the marketing home page component
import MarketingHomePage from "@/components/marketing/home-page"

const WORKSPACE_DEFAULTS: Record<string, string> = {
  business: "/business/dashboard",
  accountant: "/accountant/dashboard",
  developer: "/developer/dashboard",
  admin: "/admin/dashboard",
}

export default function RootPage() {
  const router = useRouter()
  const { isAuthenticated, activeWorkspace, getMemberships } = useWorkspaceStore()
  const [checked, setChecked] = useState(false)

  useEffect(() => {
    // After hydration, check auth state
    if (!isAuthenticated) {
      setChecked(true)  // Show marketing page
      return
    }

    const memberships = getMemberships()

    if (memberships.length === 0) {
      router.replace("/auth/login")
      return
    }

    if (memberships.length > 1) {
      router.replace("/workspace-select")
      return
    }

    const ws = activeWorkspace?.workspaceType ?? memberships[0].workspaceType
    const lastPath = activeWorkspace?.membership.lastVisitedPath
    router.replace(lastPath ?? WORKSPACE_DEFAULTS[ws] ?? "/auth/login")
  }, [isAuthenticated, activeWorkspace, getMemberships, router])

  // Show marketing home for unauthenticated users
  if (checked && !isAuthenticated) {
    return <MarketingHomePage />
  }

  // Loading spinner while checking
  return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: "#000" }}>
      <div className="w-8 h-8 border-2 border-white/10 border-t-blue-500 rounded-full animate-spin" />
    </div>
  )
}
