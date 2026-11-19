"use client"

import { useAppStore } from "@/lib/store"
import { Header } from "./header"
import { Sidebar } from "./sidebar"
import { cn } from "@/lib/utils"
import { Suspense } from "react"

export function AppLayout({ children }: { children: React.ReactNode }) {
  const { sidebarOpen } = useAppStore()

  return (
    <div className="min-h-screen bg-gray-50">
      <Suspense fallback={null}>
        <Header />
      </Suspense>
      <Suspense fallback={null}>
        <Sidebar />
      </Suspense>
      <main
        className={cn(
          "pt-16 transition-all duration-300",
          sidebarOpen ? "pl-64" : "pl-0"
        )}
      >
        <div className="p-6">{children}</div>
      </main>
    </div>
  )
}
