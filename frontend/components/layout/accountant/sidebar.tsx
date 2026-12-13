"use client"
import { cn } from "@/lib/utils"
import { useWorkspaceStore } from "@/lib/workspace-store"
import { WorkspaceSwitcher } from "../workspace-switcher"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { LayoutDashboard,Users,FileCheck } from "lucide-react"

const items=[
 {label:"Dashboard",href:"/accountant/dashboard",icon:LayoutDashboard},
 {label:"Client directory",href:"/accountant/clients",icon:Users},
 {label:"Return preparation",href:"/accountant/filings",icon:FileCheck},
]
export function AccountantSidebar(){
 const pathname=usePathname()
 const {sidebarOpen}=useWorkspaceStore()
 if(!sidebarOpen)return null
 return <aside className="fixed left-0 top-16 z-30 hidden h-[calc(100vh-4rem)] w-60 flex-col border-r border-gray-200 bg-white sm:flex"><div className="border-b border-gray-100 p-3"><WorkspaceSwitcher/></div><nav className="flex-1 space-y-1 overflow-y-auto p-3">{items.map((item)=>{const active=pathname===item.href||pathname?.startsWith(item.href+"/");return <Link key={item.href} href={item.href} className={cn("flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium",active?"bg-blue-50 text-blue-700":"text-gray-600 hover:bg-gray-100")}><item.icon className="h-4 w-4"/>{item.label}</Link>})}</nav></aside>
}
