"use client"
import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import {
  MousePointerClick, FormInput, Tag, LayoutGrid, Table2, Layers,
  MessageSquare, ChevronDown, Info, Bell, BarChart2, KeySquare,
  Lock, Upload, Loader, Inbox, TrendingUp, BarChart, Navigation, AlertTriangle
} from "lucide-react"

const categories = [
  { label: "Buttons", href: "/component-lab/buttons", icon: MousePointerClick, count: 7, desc: "Primary, secondary, outline, ghost, loading states, icon variants" },
  { label: "Inputs & Forms", href: "/component-lab/inputs", icon: FormInput, count: 6, desc: "Text, number, search, textarea, label, error, hint variants" },
  { label: "Badges & Tags", href: "/component-lab/badges", icon: Tag, count: 8, desc: "Status, semantic, size variants with optional dot indicator" },
  { label: "Cards", href: "/component-lab/cards", icon: LayoutGrid, count: 5, desc: "Base, hover, stat, action, bordered card variants" },
  { label: "Data Tables", href: "/component-lab/tables", icon: Table2, count: 3, desc: "Sortable, paginated, row-click, loading and empty states" },
  { label: "Tabs", href: "/component-lab/tabs", icon: Layers, count: 3, desc: "Pills, underline, and solid tab variants" },
  { label: "Modals & Dialogs", href: "/component-lab/modals", icon: MessageSquare, count: 4, desc: "Size variants, confirm dialog, footer actions" },
  { label: "Dropdowns", href: "/component-lab/dropdowns", icon: ChevronDown, count: 3, desc: "Action menu, select dropdown, alignment options" },
  { label: "Tooltips", href: "/component-lab/tooltips", icon: Info, count: 4, desc: "Top, bottom, left, right positioning" },
  { label: "Notifications", href: "/component-lab/notifications", icon: Bell, count: 4, desc: "Success, error, warning, info toast messages" },
  { label: "Progress", href: "/component-lab/progress", icon: BarChart2, count: 3, desc: "Bar progress, step progress wizard, color variants" },
  { label: "OTP Input", href: "/component-lab/otp", icon: KeySquare, count: 2, desc: "6-digit OTP, keyboard navigation, paste support" },
  { label: "Password", href: "/component-lab/password", icon: Lock, count: 2, desc: "Show/hide toggle, strength meter indicator" },
  { label: "File Upload", href: "/component-lab/upload", icon: Upload, count: 2, desc: "Drag & drop, file list, size validation" },
  { label: "Loading States", href: "/component-lab/loading", icon: Loader, count: 4, desc: "Skeletons, spinners, card skeleton, table skeleton" },
  { label: "Empty States", href: "/component-lab/empty", icon: Inbox, count: 3, desc: "Size variants, with and without actions" },
  { label: "Stat Cards", href: "/component-lab/stats", icon: TrendingUp, count: 4, desc: "With trend, icon color variants, click action" },
  { label: "Charts", href: "/component-lab/charts", icon: BarChart, count: 4, desc: "Line, bar, area, donut charts using Recharts" },
  { label: "Navigation", href: "/component-lab/navigation", icon: Navigation, count: 3, desc: "Sidebar nav, breadcrumbs, nested items" },
  { label: "Alerts", href: "/component-lab/alerts", icon: AlertTriangle, count: 4, desc: "Info, success, warning, error with dismiss" },
]

export default function ComponentLabHome() {
  return (
    <div className="max-w-5xl space-y-8">
      <div>
        <div className="flex items-center gap-3 mb-3">
          <Badge variant="info">Component Library v1.0</Badge>
          <Badge variant="success" dot>All components stable</Badge>
        </div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">IAPFSAI Component Lab</h1>
        <p className="text-gray-600 max-w-2xl">
          A complete, interactive library of enterprise-grade UI components built for IAPFSAI GST Cloud.
          Every component is fully interactive — test them here before using in the product.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {categories.map((cat) => (
          <Link
            key={cat.href}
            href={cat.href}
            className="group bg-white border border-gray-200 rounded-xl p-5 hover:border-blue-300 hover:shadow-md transition-all duration-200"
          >
            <div className="flex items-start justify-between mb-3">
              <div className="w-9 h-9 rounded-lg bg-blue-50 flex items-center justify-center group-hover:bg-blue-100 transition-colors">
                <cat.icon className="w-4.5 h-4.5 text-blue-600" />
              </div>
              <span className="text-xs text-gray-400 font-medium">{cat.count} variants</span>
            </div>
            <h3 className="text-sm font-semibold text-gray-900 mb-1 group-hover:text-blue-700 transition-colors">
              {cat.label}
            </h3>
            <p className="text-xs text-gray-500 leading-relaxed">{cat.desc}</p>
          </Link>
        ))}
      </div>

      <div className="bg-[#1E3A5F] rounded-2xl p-6 text-white">
        <h2 className="text-lg font-semibold mb-1">Design System</h2>
        <p className="text-blue-200 text-sm mb-5">Core tokens used across all components</p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { name: "Primary Navy", hex: "#1E3A5F", cls: "bg-[#1E3A5F] border border-white/20" },
            { name: "Action Blue", hex: "#2563EB", cls: "bg-blue-600" },
            { name: "Success", hex: "#16A34A", cls: "bg-green-600" },
            { name: "Warning", hex: "#D97706", cls: "bg-amber-600" },
            { name: "Error", hex: "#DC2626", cls: "bg-red-600" },
            { name: "Surface", hex: "#F8FAFC", cls: "bg-gray-50 border border-white/20" },
            { name: "Border", hex: "#E2E8F0", cls: "bg-gray-200 border border-white/20" },
            { name: "Text Primary", hex: "#0F172A", cls: "bg-slate-900" },
          ].map((c) => (
            <div key={c.name} className="flex items-center gap-2.5">
              <div className={`w-8 h-8 rounded-lg ${c.cls} shrink-0`} />
              <div>
                <p className="text-xs font-medium text-white">{c.name}</p>
                <p className="text-xs text-blue-200 font-mono">{c.hex}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
