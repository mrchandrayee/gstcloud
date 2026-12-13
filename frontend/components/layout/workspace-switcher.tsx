"use client"
import { useWorkspaceStore } from "@/lib/workspace-store"
import type { WorkspaceMembership,WorkspaceType } from "@/types/workspace"
import { cn } from "@/lib/utils"
import { ChevronDown,Building2,Users,Code,Shield } from "lucide-react"
import { useRouter } from "next/navigation"
import { useState } from "react"

const wsConfig:Record<WorkspaceType,{icon:React.ElementType;color:string;label:string;defaultPath:string}>={
 business:{icon:Building2,color:"text-blue-600 bg-blue-50",label:"Business",defaultPath:"/business/dashboard"},
 accountant:{icon:Users,color:"text-green-600 bg-green-50",label:"Accountant",defaultPath:"/accountant/dashboard"},
 developer:{icon:Code,color:"text-purple-600 bg-purple-50",label:"Developer",defaultPath:"/developer/dashboard"},
 admin:{icon:Shield,color:"text-slate-600 bg-slate-100",label:"Admin",defaultPath:"/admin/dashboard"},
 partner:{icon:Building2,color:"text-indigo-600 bg-indigo-50",label:"Partner",defaultPath:"/workspace-select"},
}
const planLabels:Record<string,string>={free:"Free",starter:"Starter",growth:"Growth",enterprise:"Enterprise"}
export function WorkspaceSwitcher({collapsed}:{collapsed?:boolean}){
 const router=useRouter()
 const {activeWorkspace,getMemberships,switchWorkspace}=useWorkspaceStore()
 const [open,setOpen]=useState(false)
 const memberships=getMemberships()
 if(!activeWorkspace)return null
 const current=activeWorkspace.membership,cfg=wsConfig[current.workspaceType],Icon=cfg.icon
 const handleSwitch=(membership:WorkspaceMembership)=>{
  switchWorkspace(membership)
  setOpen(false)
  router.push(membership.lastVisitedPath??wsConfig[membership.workspaceType].defaultPath)
 }
 if(collapsed)return <button onClick={()=>setOpen(!open)} className={cn("flex h-10 w-10 items-center justify-center rounded-xl",cfg.color)}><Icon className="h-5 w-5"/></button>
 return <div className="relative"><button onClick={()=>setOpen(!open)} className="group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-gray-100"><div className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-lg",cfg.color)}><Icon className="h-4 w-4"/></div><div className="min-w-0 flex-1 text-left"><p className="truncate text-sm font-semibold text-gray-900">{current.organizationName}</p><p className="text-xs text-gray-500">{cfg.label} · {planLabels[current.plan]??current.plan}</p></div><ChevronDown className={cn("h-4 w-4 shrink-0 text-gray-400 transition-transform",open&&"rotate-180")}/></button>{open&&<><button aria-label="Close workspace menu" className="fixed inset-0 z-40 cursor-default" onClick={()=>setOpen(false)}/><div className="absolute left-0 right-0 top-full z-50 mt-1 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-lg"><div className="border-b border-gray-100 px-3 py-2"><p className="text-xs font-semibold uppercase tracking-wider text-gray-400">Your workspaces</p></div><div className="space-y-0.5 p-1.5">{memberships.map((membership)=>{const item=wsConfig[membership.workspaceType],ItemIcon=item.icon,isActive=membership.id===current.id;return <button key={membership.id} onClick={()=>handleSwitch(membership)} className={cn("flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors",isActive?"bg-blue-50":"hover:bg-gray-50")}><div className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-lg",item.color)}><ItemIcon className="h-4 w-4"/></div><div className="min-w-0 flex-1"><p className={cn("truncate text-sm font-medium",isActive?"text-blue-700":"text-gray-900")}>{membership.organizationName}</p><p className="text-xs text-gray-500">{item.label} · {planLabels[membership.plan]??membership.plan}</p></div>{isActive&&<span className="h-2 w-2 rounded-full bg-blue-600"/>}</button>})}</div></div></>}</div>
}
