"use client"
import { useWorkspaceStore } from "@/lib/workspace-store"
import { Menu,LogOut,Settings,ChevronDown } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"

interface TopbarProps{breadcrumbs?:{label:string;href?:string}[]}
export function WorkspaceTopbar({breadcrumbs}:TopbarProps){
 const router=useRouter()
 const {user,activeWorkspace,logout,toggleSidebar}=useWorkspaceStore()
 const [menuOpen,setMenuOpen]=useState(false)
 const initials=user?.name.split(" ").map((part)=>part[0]).join("").slice(0,2).toUpperCase()||"U"
 const settingsPath=activeWorkspace?.workspaceType==="business"?"/business/settings":activeWorkspace?.workspaceType==="developer"?"/developer/credentials":activeWorkspace?.workspaceType==="admin"?"/admin/dashboard":"/accountant/dashboard"
 const signOut=()=>{logout();router.replace("/auth/login")}
 return <header className="fixed left-0 right-0 top-0 z-40 flex h-16 items-center gap-4 border-b border-gray-200 bg-white px-4"><button onClick={toggleSidebar} className="shrink-0 rounded-lg p-2 text-gray-500 transition-colors hover:bg-gray-100"><Menu className="h-5 w-5"/></button>{breadcrumbs&&breadcrumbs.length>0&&<nav className="hidden min-w-0 flex-1 items-center gap-1.5 text-sm md:flex">{breadcrumbs.map((crumb,index)=><span key={`${crumb.label}-${index}`} className="flex min-w-0 items-center gap-1.5">{index>0&&<span className="text-gray-300">/</span>}{crumb.href&&index<breadcrumbs.length-1?<Link href={crumb.href} className="truncate text-gray-500 hover:text-gray-900">{crumb.label}</Link>:<span className="truncate font-medium text-gray-900">{crumb.label}</span>}</span>)}</nav>}<div className="flex-1"/>{activeWorkspace&&<span className="hidden max-w-48 truncate text-xs text-gray-500 sm:block">{activeWorkspace.membership.organizationName}</span>}<div className="relative"><button onClick={()=>setMenuOpen(!menuOpen)} className="flex items-center gap-2 rounded-lg px-2 py-1.5 transition-colors hover:bg-gray-100"><span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#1E3A5F] text-xs font-bold text-white">{initials}</span><span className="hidden max-w-28 truncate text-sm font-medium text-gray-700 sm:block">{user?.name.split(" ")[0]}</span><ChevronDown className="h-3.5 w-3.5 text-gray-400"/></button>{menuOpen&&<><button aria-label="Close user menu" className="fixed inset-0 z-40 cursor-default" onClick={()=>setMenuOpen(false)}/><div className="absolute right-0 top-full z-50 mt-2 w-60 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-lg"><div className="border-b border-gray-100 px-4 py-3"><p className="text-sm font-semibold text-gray-900">{user?.name}</p><p className="truncate text-xs text-gray-500">{user?.email}</p></div><div className="p-1.5"><Link href={settingsPath} onClick={()=>setMenuOpen(false)} className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-gray-700 hover:bg-gray-100"><Settings className="h-4 w-4 text-gray-400"/>Workspace settings</Link><button onClick={signOut} className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-red-600 hover:bg-red-50"><LogOut className="h-4 w-4"/>Sign out</button></div></div></>}</div></header>
}
