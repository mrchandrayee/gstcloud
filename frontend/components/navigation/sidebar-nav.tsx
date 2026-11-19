"use client"
import { cn } from "@/lib/utils"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { LucideIcon, ChevronRight } from "lucide-react"
import { useState } from "react"

export interface NavItem {
  label: string
  href?: string
  icon?: LucideIcon
  badge?: string | number
  badgeVariant?: "default" | "blue" | "red"
  children?: NavItem[]
  exact?: boolean
}

export interface NavGroup {
  title?: string
  items: NavItem[]
}

interface SidebarNavProps {
  groups: NavGroup[]
  collapsed?: boolean
  className?: string
}

function NavLink({
  item,
  collapsed,
  depth = 0,
}: {
  item: NavItem
  collapsed?: boolean
  depth?: number
}) {
  const pathname = usePathname()
  const [expanded, setExpanded] = useState(false)

  const isActive = item.href
    ? item.exact
      ? pathname === item.href
      : pathname === item.href || pathname?.startsWith(item.href + "/")
    : false

  const hasChildren = item.children && item.children.length > 0
  const isParentActive = hasChildren && item.children?.some(
    (c) => c.href && (pathname === c.href || pathname?.startsWith(c.href + "/"))
  )

  if (hasChildren) {
    return (
      <div>
        <button
          onClick={() => setExpanded((e) => !e)}
          className={cn(
            "w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all",
            isParentActive
              ? "bg-blue-50 text-blue-700"
              : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
          )}
        >
          {item.icon && <item.icon className="w-4 h-4 shrink-0" />}
          {!collapsed && <span className="flex-1 text-left">{item.label}</span>}
          {!collapsed && (
            <ChevronRight
              className={cn("w-4 h-4 text-gray-400 transition-transform", (expanded || isParentActive) && "rotate-90")}
            />
          )}
        </button>
        {(expanded || isParentActive) && !collapsed && (
          <div className="mt-1 ml-4 pl-3 border-l border-gray-200 space-y-0.5">
            {item.children?.map((child) => (
              <NavLink key={child.href ?? child.label} item={child} depth={depth + 1} />
            ))}
          </div>
        )}
      </div>
    )
  }

  return (
    <Link
      href={item.href ?? "#"}
      className={cn(
        "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all",
        isActive
          ? "bg-blue-50 text-blue-700"
          : "text-gray-600 hover:bg-gray-100 hover:text-gray-900",
        depth > 0 && "py-1.5"
      )}
    >
      {item.icon && <item.icon className="w-4 h-4 shrink-0" />}
      {!collapsed && <span className="flex-1">{item.label}</span>}
      {!collapsed && item.badge !== undefined && (
        <span
          className={cn(
            "px-1.5 py-0.5 text-xs font-semibold rounded-full",
            item.badgeVariant === "red"
              ? "bg-red-100 text-red-700"
              : item.badgeVariant === "blue"
              ? "bg-blue-100 text-blue-700"
              : "bg-gray-100 text-gray-600"
          )}
        >
          {item.badge}
        </span>
      )}
    </Link>
  )
}

export function SidebarNav({ groups, collapsed, className }: SidebarNavProps) {
  return (
    <nav className={cn("space-y-5", className)}>
      {groups.map((group, gi) => (
        <div key={gi}>
          {group.title && !collapsed && (
            <p className="px-3 mb-1.5 text-[11px] font-semibold text-gray-400 uppercase tracking-widest">
              {group.title}
            </p>
          )}
          <div className="space-y-0.5">
            {group.items.map((item) => (
              <NavLink key={item.href ?? item.label} item={item} collapsed={collapsed} />
            ))}
          </div>
        </div>
      ))}
    </nav>
  )
}
