"use client"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { LayoutDashboard, FileText, Building2, BarChart3, Settings } from "lucide-react"

const tabs = [
  { label: "Home", href: "/business/dashboard", icon: LayoutDashboard },
  { label: "Invoices", href: "/business/invoices", icon: FileText },
  { label: "GSTINs", href: "/business/gstins", icon: Building2 },
  { label: "Reports", href: "/business/reports", icon: BarChart3 },
  { label: "Settings", href: "/business/settings", icon: Settings },
]

export function BusinessMobileNav() {
  const pathname = usePathname()
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-gray-200 sm:hidden">
      <div className="flex items-center justify-around px-2 py-2 safe-area-bottom">
        {tabs.map((tab) => {
          const isActive = pathname === tab.href || pathname?.startsWith(tab.href + "/")
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={cn(
                "flex flex-col items-center gap-1 px-3 py-1.5 rounded-xl transition-colors min-w-0",
                isActive ? "text-blue-600" : "text-gray-500 hover:text-gray-700"
              )}
            >
              <div className={cn(
                "w-9 h-9 flex items-center justify-center rounded-xl transition-colors",
                isActive ? "bg-blue-50" : ""
              )}>
                <tab.icon className="w-5 h-5" />
              </div>
              <span className="text-[10px] font-medium truncate">{tab.label}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
