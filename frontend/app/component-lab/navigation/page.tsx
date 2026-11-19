"use client"
import { SidebarNav } from "@/components/navigation/sidebar-nav"
import { Preview, Section } from "../_components/preview"
import {
  LayoutDashboard, FileText, Truck, FolderOpen, Settings,
  Code, FlaskConical, Users, BarChart3
} from "lucide-react"

export default function NavigationPage() {
  const businessNav = [
    {
      title: "Overview",
      items: [
        { label: "Dashboard", href: "/component-lab/navigation", icon: LayoutDashboard, exact: true },
      ],
    },
    {
      title: "GST",
      items: [
        { label: "My GSTINs", href: "/component-lab/navigation/gstins", icon: FolderOpen },
        { label: "Invoices", href: "/component-lab/navigation/invoices", icon: FileText, badge: 12 },
        { label: "E-Way Bills", href: "/component-lab/navigation/eway", icon: Truck },
      ],
    },
    {
      title: "Account",
      items: [
        { label: "Settings", href: "/component-lab/navigation/settings", icon: Settings },
      ],
    },
  ]

  const devNav = [
    {
      items: [
        { label: "Dashboard", href: "/component-lab/navigation", icon: LayoutDashboard, exact: true },
        {
          label: "API Console",
          icon: Code,
          children: [
            { label: "Credentials", href: "/component-lab/navigation/creds" },
            { label: "Playground", href: "/component-lab/navigation/play" },
            { label: "Logs", href: "/component-lab/navigation/logs", badge: 3, badgeVariant: "red" as const },
            { label: "Webhooks", href: "/component-lab/navigation/hooks" },
          ],
        },
        { label: "Sandbox", href: "/component-lab/navigation/sandbox", icon: FlaskConical },
        { label: "Analytics", href: "/component-lab/navigation/analytics", icon: BarChart3 },
        { label: "Team", href: "/component-lab/navigation/team", icon: Users },
      ],
    },
  ]

  return (
    <div className="max-w-4xl space-y-10">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 mb-1">Sidebar Navigation</h1>
        <p className="text-gray-500">Role-specific navigation with active states, badges, and nested items.</p>
      </div>

      <Section title="Business Workspace Navigation">
        <Preview>
          <div className="w-56 border border-gray-200 rounded-xl p-3 bg-white">
            <SidebarNav groups={businessNav} />
          </div>
        </Preview>
      </Section>

      <Section title="Developer Workspace Navigation — With Nested Items">
        <Preview>
          <div className="w-56 border border-gray-200 rounded-xl p-3 bg-white">
            <SidebarNav groups={devNav} />
          </div>
        </Preview>
      </Section>

      <Section title="Breadcrumbs">
        <Preview>
          <div className="space-y-3">
            {[
              ["Dashboard", "GSTINs", "27AABCU9603R1ZM"],
              ["Dashboard", "Invoices", "Create Invoice"],
              ["Admin", "Tenants", "ACME Tech", "Usage"],
            ].map((crumbs, i) => (
              <div key={i} className="flex items-center gap-1.5 text-sm">
                {crumbs.map((c, j) => (
                  <span key={c} className="flex items-center gap-1.5">
                    {j > 0 && <span className="text-gray-300">/</span>}
                    <span className={j === crumbs.length - 1 ? "text-gray-900 font-medium" : "text-gray-500 hover:text-gray-700 cursor-pointer"}>
                      {c}
                    </span>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </Preview>
      </Section>
    </div>
  )
}
