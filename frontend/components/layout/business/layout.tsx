"use client"
import { useWorkspaceStore } from "@/lib/workspace-store"
import { WorkspaceTopbar } from "../workspace-topbar"
import { BusinessSidebar } from "./sidebar"
import { BusinessMobileNav } from "./mobile-nav"
import { cn } from "@/lib/utils"
import { useEffect } from "react"
import { useRouter, usePathname } from "next/navigation"

interface BusinessLayoutProps {
  children: React.ReactNode
  breadcrumbs?: { label: string; href?: string }[]
}

export function BusinessLayout({ children, breadcrumbs }: BusinessLayoutProps) {
  const { isAuthenticated, isHydrated, activeWorkspace, canAccess, sidebarOpen, setLastVisitedPath } = useWorkspaceStore()
  const router = useRouter()
  const pathname = usePathname()

  useEffect(() => {
    if (isHydrated && !isAuthenticated) {
      router.replace("/auth/login")
      return
    }
    if (isHydrated && isAuthenticated && !canAccess("business")) {
      router.replace("/workspace-select")
      return
    }
    if (isHydrated && isAuthenticated && activeWorkspace?.workspaceType !== "business") {
      router.replace("/workspace-select")
      return
    }
  }, [isAuthenticated, isHydrated, activeWorkspace, canAccess, router])

  useEffect(() => {
    if (pathname) setLastVisitedPath(pathname)
  }, [pathname, setLastVisitedPath])

  if (!isHydrated || !isAuthenticated || activeWorkspace?.workspaceType !== "business") return null

  return (
    <div className="min-h-screen bg-gray-50">
      <WorkspaceTopbar breadcrumbs={breadcrumbs} />
      <BusinessSidebar />
      <main
        className={cn(
          "pt-16 pb-20 sm:pb-0 transition-all duration-200",
          sidebarOpen ? "sm:pl-60" : "pl-0"
        )}
      >
        <div className="p-4 sm:p-6 max-w-7xl mx-auto">{children}</div>
      </main>
      <BusinessMobileNav />
    </div>
  )
}
