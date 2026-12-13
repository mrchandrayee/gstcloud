"use client"
import { cn } from "@/lib/utils"
import { useWorkspaceStore } from "@/lib/workspace-store"
import { WorkspaceSwitcher } from "../workspace-switcher"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { LayoutDashboard,Key,Terminal,ScrollText,BarChart3,BookOpen } from "lucide-react"

const groups=[
 {title:"Overview",items:[{label:"Dashboard",href:"/developer/dashboard",icon:LayoutDashboard},{label:"API analytics",href:"/developer/analytics",icon:BarChart3}]},
 {title:"API access",items:[{label:"Credentials",href:"/developer/credentials",icon:Key},{label:"API playground",href:"/developer/playground",icon:Terminal},{label:"Request logs",href:"/developer/logs",icon:ScrollText}]},
 {title:"Resources",items:[{label:"API documentation",href:"/developer/docs",icon:BookOpen}]},
]
export function DeveloperSidebar(){
 const pathname=usePathname()
 const {sidebarOpen}=useWorkspaceStore()
 if(!sidebarOpen)return null
 return <aside className="fixed left-0 top-16 z-30 hidden h-[calc(100vh-4rem)] w-60 flex-col border-r border-gray-200 bg-white sm:flex"><div className="border-b border-gray-100 p-3"><WorkspaceSwitcher/><div className="mx-1 mt-2 rounded-lg bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-700">Production read-only API</div></div><nav className="flex-1 space-y-5 overflow-y-auto p-3">{groups.map((group)=><div key={group.title}><p className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-widest text-gray-400">{group.title}</p><div className="space-y-0.5">{group.items.map((item)=>{const active=pathname===item.href||pathname?.startsWith(item.href+"/");return <Link key={item.href} href={item.href} className={cn("flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium",active?"bg-blue-50 text-blue-700":"text-gray-600 hover:bg-gray-100")}><item.icon className="h-4 w-4"/>{item.label}</Link>})}</div></div>)}</nav></aside>
}
