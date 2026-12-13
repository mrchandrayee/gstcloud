"use client"

import { useEffect,useState } from "react"
import { AdminLayout } from "@/components/layout/admin/layout"
import { PageHeader } from "@/components/business/page-header"
import { Alert } from "@/components/feedback/alert"
import { apiRequest } from "@/lib/api"

type Audit={id:string;organization_id:string|null;user_id:string|null;action:string;entity_type:string;entity_id:string|null;metadata:string|null;ip_address:string|null;created_at:string}
export default function AdminAuditLogPage(){
 const [rows,setRows]=useState<Audit[]>([]),[error,setError]=useState(""),[loading,setLoading]=useState(true)
 useEffect(()=>{let active=true;apiRequest<{success:true;logs:Audit[]}>("/api/admin/audit-logs").then((result)=>{if(active)setRows(result.logs)}).catch((err)=>{if(active)setError(err instanceof Error?err.message:"Unable to load audit logs.")}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[])
 return <AdminLayout breadcrumbs={[{label:"Dashboard",href:"/admin/dashboard"},{label:"Audit log"}]}><PageHeader title="Audit log" subtitle="Recorded platform security and business events."/>{error&&<Alert variant="error">{error}</Alert>}<div className="mt-4 overflow-x-auto rounded-xl border bg-white">{loading?<p className="p-8 text-sm text-gray-500">Loading audit events…</p>:<table className="w-full text-sm"><thead className="bg-gray-50 text-left text-xs uppercase text-gray-500"><tr>{["Time","Action","Entity","Entity ID","User","Organization","Metadata"].map(x=><th key={x} className="px-3 py-3">{x}</th>)}</tr></thead><tbody className="divide-y">{rows.map(row=><tr key={row.id}><td className="whitespace-nowrap px-3 py-3">{new Date(row.created_at).toLocaleString()}</td><td className="px-3 py-3 font-medium">{row.action}</td><td className="px-3 py-3">{row.entity_type}</td><td className="px-3 py-3 font-mono text-xs">{row.entity_id||"—"}</td><td className="px-3 py-3 font-mono text-xs">{row.user_id||"—"}</td><td className="px-3 py-3 font-mono text-xs">{row.organization_id||"—"}</td><td className="max-w-xs truncate px-3 py-3 text-xs">{row.metadata||"—"}</td></tr>)}</tbody></table>}</div></AdminLayout>
}
