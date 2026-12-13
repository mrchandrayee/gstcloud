"use client"
import { cn } from "@/lib/utils"
import { useWorkspaceStore } from "@/lib/workspace-store"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { LayoutDashboard,Building2,Users,Shield } from "lucide-react"

const items=[
 {label:"Dashboard",href:"/admin/dashboard",icon:LayoutDashboard},
 {label:"Tenants",href:"/admin/tenants",icon:Building2},
 {label:"Platform users",href:"/admin/users",icon:Users},
 {label:"Audit log",href:"/admin/audit-log",icon:Shield},
]
export function AdminSidebar(){
 const pathname=usePathname()
 const {sidebarOpen,user}=useWorkspaceStore()
 if(!sidebarOpen)return null
 return <aside className="fixed left-0 top-16 z-30 hidden h-[calc(100vh-4rem)] w-60 flex-col bg-[#1E3A5F] sm:flex"><div className="border-b border-white/10 px-4 py-4"><p className="text-xs font-semibold uppercase tracking-widest text-blue-200">Platform Admin</p><p className="mt-0.5 text-sm font-bold text-white">IAPFSAI GST Cloud</p><p className="mt-2 text-xs text-blue-200">{user?.email}</p></div><nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">{items.map((item)=>{const active=pathname===item.href||pathname?.startsWith(item.href+"/");return <Link key={item.href} href={item.href} className={cn("flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium",active?"bg-white/15 text-white":"text-blue-100/80 hover:bg-white/10 hover:text-white")}><item.icon className="h-4 w-4"/>{item.label}</Link>})}</nav></aside>
}
