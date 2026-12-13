"use client"

import { useCallback,useEffect,useState } from "react"
import { AdminLayout } from "@/components/layout/admin/layout"
import { PageHeader } from "@/components/business/page-header"
import { Button } from "@/components/ui/button"
import { Select } from "@/components/ui/select"
import { Alert } from "@/components/feedback/alert"
import { apiRequest } from "@/lib/api"
import { RefreshCw } from "lucide-react"

type Tenant={id:string;name:string;legal_name:string;workspace_type:string;plan:string;status:string;created_at:string;members:number;gstins:number;invoices:number}
export default function AdminTenantsPage(){
 const [rows,setRows]=useState<Tenant[]>([]),[loading,setLoading]=useState(true),[error,setError]=useState(""),[saving,setSaving]=useState<string|null>(null)
 const load=useCallback(async()=>{setLoading(true);setError("");try{const result=await apiRequest<{success:true;tenants:Tenant[]}>("/api/admin/tenants");setRows(result.tenants)}catch(err){setError(err instanceof Error?err.message:"Unable to load tenants.")}finally{setLoading(false)}},[])
 useEffect(()=>{void load()},[load])
 const change=async(id:string,status:string)=>{setSaving(id);setError("");try{await apiRequest(`/api/admin/tenants/${id}/status`,{method:"PATCH",body:{status}});await load()}catch(err){setError(err instanceof Error?err.message:"Unable to update tenant.")}finally{setSaving(null)}}
 return <AdminLayout breadcrumbs={[{label:"Dashboard",href:"/admin/dashboard"},{label:"Tenants"}]}><PageHeader title="Tenant management" subtitle="Organizations and their persisted usage counts."/><div className="mb-4 flex justify-end"><Button size="sm" variant="outline" onClick={()=>void load()} disabled={loading}><RefreshCw className="mr-2 h-4 w-4"/>Refresh</Button></div>{error&&<Alert variant="error" className="mb-4">{error}</Alert>}<div className="overflow-x-auto rounded-xl border bg-white">{loading?<p className="p-8 text-sm text-gray-500">Loading tenants…</p>:<table className="w-full text-sm"><thead className="bg-gray-50 text-left text-xs uppercase text-gray-500"><tr>{["Organization","Type","Plan","Members","GSTINs","Invoices","Status","Change status"].map(x=><th key={x} className="px-3 py-3">{x}</th>)}</tr></thead><tbody className="divide-y">{rows.map(row=><tr key={row.id}><td className="px-3 py-3"><p className="font-medium">{row.name}</p><p className="text-xs text-gray-400">{row.id}</p></td><td className="px-3 py-3">{row.workspace_type}</td><td className="px-3 py-3">{row.plan}</td><td className="px-3 py-3">{row.members}</td><td className="px-3 py-3">{row.gstins}</td><td className="px-3 py-3">{row.invoices}</td><td className="px-3 py-3">{row.status}</td><td className="px-3 py-3"><Select size="sm" value={row.status} disabled={saving===row.id} onChange={(event)=>void change(row.id,event.target.value)} options={[{value:"ACTIVE",label:"Active"},{value:"SUSPENDED",label:"Suspended"},{value:"CLOSED",label:"Closed"}]}/></td></tr>)}</tbody></table>}</div></AdminLayout>
}
