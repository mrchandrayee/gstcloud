"use client"
import { cn } from "@/lib/utils"
import { useWorkspaceStore } from "@/lib/workspace-store"
import { WorkspaceSwitcher } from "../workspace-switcher"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { LayoutDashboard,FileText,Building2,Truck,BarChart3,Settings,Users } from "lucide-react"

const navGroups=[
 {title:"Overview",items:[{label:"Dashboard",href:"/business/dashboard",icon:LayoutDashboard}]},
 {title:"Business records",items:[{label:"Sales invoices",href:"/business/invoices",icon:FileText},{label:"GSTIN registrations",href:"/business/gstins",icon:Building2},{label:"E-Way Bill drafts",href:"/business/eway-bills",icon:Truck}]},
 {title:"Insights",items:[{label:"Invoice reports",href:"/business/reports",icon:BarChart3}]},
 {title:"Organization",items:[{label:"Company profile",href:"/business/settings/company",icon:Settings},{label:"Team access",href:"/business/settings/team",icon:Users}]},
]
export function BusinessSidebar(){
 const pathname=usePathname()
 const {sidebarOpen}=useWorkspaceStore()
 if(!sidebarOpen)return null
 return <aside className="fixed left-0 top-16 z-30 hidden h-[calc(100vh-4rem)] w-60 flex-col border-r border-gray-200 bg-white sm:flex"><div className="border-b border-gray-100 p-3"><WorkspaceSwitcher/></div><nav className="flex-1 space-y-5 overflow-y-auto p-3">{navGroups.map((group)=><div key={group.title}><p className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-widest text-gray-400">{group.title}</p><div className="space-y-0.5">{group.items.map((item)=>{const active=pathname===item.href||pathname?.startsWith(item.href+"/");return <Link key={item.href} href={item.href} className={cn("flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",active?"bg-blue-50 text-blue-700":"text-gray-600 hover:bg-gray-100 hover:text-gray-900")}><item.icon className="h-4 w-4 shrink-0"/>{item.label}</Link>})}</div></div>)}</nav></aside>
}
