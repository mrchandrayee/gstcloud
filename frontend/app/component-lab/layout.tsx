"use client"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { Layers } from "lucide-react"

const categories = [
  { label: "Overview", href: "/component-lab" },
  { label: "Buttons", href: "/component-lab/buttons" },
  { label: "Inputs & Forms", href: "/component-lab/inputs" },
  { label: "Badges & Tags", href: "/component-lab/badges" },
  { label: "Cards", href: "/component-lab/cards" },
  { label: "Data Tables", href: "/component-lab/tables" },
  { label: "Tabs", href: "/component-lab/tabs" },
  { label: "Modals & Drawers", href: "/component-lab/modals" },
  { label: "Dropdowns", href: "/component-lab/dropdowns" },
  { label: "Tooltips", href: "/component-lab/tooltips" },
  { label: "Notifications", href: "/component-lab/notifications" },
  { label: "Progress", href: "/component-lab/progress" },
  { label: "OTP Input", href: "/component-lab/otp" },
  { label: "Password", href: "/component-lab/password" },
  { label: "File Upload", href: "/component-lab/upload" },
  { label: "Loading States", href: "/component-lab/loading" },
  { label: "Empty States", href: "/component-lab/empty" },
  { label: "Stat Cards", href: "/component-lab/stats" },
  { label: "Charts", href: "/component-lab/charts" },
  { label: "Navigation", href: "/component-lab/navigation" },
  { label: "Alerts", href: "/component-lab/alerts" },
]

export default function ComponentLabLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <aside className="w-56 shrink-0 bg-white border-r border-gray-200 flex flex-col fixed top-0 left-0 h-screen">
        <div className="p-4 border-b border-gray-100">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-[#1E3A5F] rounded-lg flex items-center justify-center">
              <Layers className="w-4 h-4 text-white" />
            </div>
            <div>
              <p className="text-sm font-bold text-gray-900">Component Lab</p>
              <p className="text-xs text-gray-500">IAPFSAI GST Cloud</p>
            </div>
          </Link>
        </div>
        <nav className="flex-1 overflow-y-auto p-3 space-y-0.5">
          {categories.map((cat) => (
            <Link
              key={cat.href}
              href={cat.href}
              className={cn(
                "flex items-center px-3 py-2 rounded-lg text-sm transition-colors",
                pathname === cat.href
                  ? "bg-blue-50 text-blue-700 font-medium"
                  : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
              )}
            >
              {cat.label}
            </Link>
          ))}
        </nav>
      </aside>

      {/* Main */}
      <main className="flex-1 ml-56 min-h-screen">
        <div className="sticky top-0 z-10 bg-white border-b border-gray-200 px-8 py-4 flex items-center justify-between">
          <p className="text-sm text-gray-500">
            Live component preview — all components are interactive
          </p>
          <Link
            href="/dashboard"
            className="text-sm text-blue-600 hover:text-blue-700 font-medium"
          >
            ← Back to App
          </Link>
        </div>
        <div className="p-8">{children}</div>
      </main>
    </div>
  )
}
