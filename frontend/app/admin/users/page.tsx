"use client"

import { useCallback,useEffect,useState } from "react"
import { AdminLayout } from "@/components/layout/admin/layout"
import { PageHeader } from "@/components/business/page-header"
import { Button } from "@/components/ui/button"
import { Alert } from "@/components/feedback/alert"
import { apiRequest } from "@/lib/api"
import { RefreshCw,UserRound } from "lucide-react"

type User={id:string;email:string;full_name:string;mobile:string;status:string;email_verified_at:string|null;created_at:string;workspaces:number}
export default function AdminUsersPage(){
 const [rows,setRows]=useState<User[]>([]),[loading,setLoading]=useState(true),[error,setError]=useState(""),[saving,setSaving]=useState<string|null>(null)
 const load=useCallback(async()=>{setLoading(true);setError("");try{const result=await apiRequest<{success:true;users:User[]}>("/api/admin/users");setRows(result.users)}catch(err){setError(err instanceof Error?err.message:"Unable to load users.")}finally{setLoading(false)}},[])
 useEffect(()=>{void load()},[load])
 const change=async(user:User)=>{const status=user.status==="ACTIVE"?"SUSPENDED":"ACTIVE";if(!window.confirm(`${status} user ${user.email}?`))return;setSaving(user.id);setError("");try{await apiRequest(`/api/admin/users/${user.id}/status`,{method:"PATCH",body:{status}});await load()}catch(err){setError(err instanceof Error?err.message:"Unable to update user.")}finally{setSaving(null)}}
 return <AdminLayout breadcrumbs={[{label:"Dashboard",href:"/admin/dashboard"},{label:"Users"}]}><PageHeader title="Platform users" subtitle="Verified status, account state and workspace membership counts."/><div className="mb-4 flex justify-end"><Button size="sm" variant="outline" onClick={()=>void load()} disabled={loading}><RefreshCw className="mr-2 h-4 w-4"/>Refresh</Button></div>{error&&<Alert variant="error" className="mb-4">{error}</Alert>}<div className="overflow-hidden rounded-xl border bg-white">{loading?<p className="p-8 text-sm text-gray-500">Loading users…</p>:rows.length===0?<p className="p-8 text-sm text-gray-500">No registered users.</p>:<div className="divide-y">{rows.map(user=><div key={user.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"><div className="flex items-center gap-3"><UserRound className="h-8 w-8 rounded-full bg-slate-100 p-1.5 text-slate-500"/><div><p className="font-medium">{user.full_name}</p><p className="text-sm text-gray-500">{user.email} · {user.mobile}</p><p className="text-xs text-gray-400">{user.workspaces} workspace(s) · {user.email_verified_at?"Email verified":"Email pending"} · Joined {user.created_at.slice(0,10)}</p></div></div><div className="flex items-center gap-3"><span className="text-xs font-semibold">{user.status}</span><Button size="sm" variant={user.status==="ACTIVE"?"danger":"outline"} disabled={saving===user.id} onClick={()=>void change(user)}>{user.status==="ACTIVE"?"Suspend":"Reactivate"}</Button></div></div>)}</div>}</div></AdminLayout>
}
