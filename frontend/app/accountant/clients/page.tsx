"use client"

import { useCallback, useEffect, useState } from "react"
import Link from "next/link"
import { AccountantLayout } from "@/components/layout/accountant/layout"
import { PageHeader } from "@/components/business/page-header"
import { Button } from "@/components/ui/button"
import { Alert } from "@/components/feedback/alert"
import { apiRequest } from "@/lib/api"
import { useWorkspaceStore } from "@/lib/workspace-store"
import { Plus, RefreshCw, Users, UserX } from "lucide-react"

type Client={id:string;client_name:string;client_gstin:string;client_email:string;client_mobile:string|null;client_state_code:string;status:string;created_at:string}

export default function AccountantClientsPage(){
 const organizationId=useWorkspaceStore((state)=>state.activeWorkspace?.membership.organizationId)
 const [clients,setClients]=useState<Client[]>([])
 const [loading,setLoading]=useState(true)
 const [error,setError]=useState("")
 const [notice,setNotice]=useState("")
 const [revoking,setRevoking]=useState<string|null>(null),[resending,setResending]=useState<string|null>(null)
 const load=useCallback(async()=>{
  if(!organizationId)return
  setLoading(true);setError("")
  try{const result=await apiRequest<{success:true;clients:Client[]}>(`/api/accountant/clients?organizationId=${encodeURIComponent(organizationId)}`);setClients(result.clients)}
  catch(err){setError(err instanceof Error?err.message:"Unable to load accountant clients.")}
  finally{setLoading(false)}
 },[organizationId])
 useEffect(()=>{void load()},[load])
 const resend=async(id:string)=>{
  setResending(id);setError("");setNotice("")
  try{const result=await apiRequest<{success:true;message:string}>(`/api/accountant/clients/${id}/resend-invitation`,{method:"POST"});setNotice(result.message);await load()}
  catch(err){setError(err instanceof Error?err.message:"Unable to resend invitation.")}
  finally{setResending(null)}
 }
 const revoke=async(id:string)=>{
  if(!window.confirm("Revoke this accountant-client connection?"))return
  setRevoking(id);setError("")
  try{await apiRequest(`/api/accountant/clients/${id}`,{method:"DELETE"});await load()}
  catch(err){setError(err instanceof Error?err.message:"Unable to revoke access.")}
  finally{setRevoking(null)}
 }
 return(
  <AccountantLayout breadcrumbs={[{label:"Dashboard",href:"/accountant/dashboard"},{label:"Clients"}]}>
   <PageHeader title="Client directory" subtitle="Manage real client records and consent-based access invitations." actions={<Link href="/accountant/clients/add"><Button size="sm"><Plus className="mr-1 h-4 w-4"/>Invite client</Button></Link>}/>
   {error&&<Alert variant="error" className="mb-4">{error}</Alert>}{notice&&<Alert variant="info" className="mb-4">{notice}</Alert>}
   <Alert variant="info" className="mb-4">Clients are not granted access merely by adding their GSTIN. They must accept the email invitation while signed into the matching business workspace.</Alert>
   <div className="mb-4 flex justify-end"><Button size="sm" variant="outline" onClick={()=>void load()} disabled={loading}><RefreshCw className="mr-2 h-4 w-4"/>Refresh</Button></div>
   <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
    {loading?<div className="p-10 text-center text-sm text-gray-500">Loading client records…</div>:clients.length===0?<div className="p-10 text-center"><Users className="mx-auto h-8 w-8 text-gray-300"/><p className="mt-3 font-semibold">No clients added</p><p className="mt-1 text-sm text-gray-500">Invite a client to establish an authorized connection.</p><Link href="/accountant/clients/add"><Button className="mt-4"><Plus className="mr-1 h-4 w-4"/>Invite client</Button></Link></div>:<div className="overflow-x-auto"><table className="w-full text-sm"><thead className="bg-gray-50 text-left text-xs uppercase text-gray-500"><tr>{["Client","GSTIN","Email","State","Connection","Added","Action"].map(x=><th key={x} className="px-4 py-3">{x}</th>)}</tr></thead><tbody className="divide-y">{clients.map(client=><tr key={client.id}><td className="px-4 py-3 font-medium">{client.client_name}</td><td className="px-4 py-3 font-mono">{client.client_gstin}</td><td className="px-4 py-3">{client.client_email}</td><td className="px-4 py-3">{client.client_state_code}</td><td className="px-4 py-3"><span className="rounded-full bg-slate-100 px-2 py-1 text-xs">{client.status}</span></td><td className="px-4 py-3">{client.created_at.slice(0,10)}</td><td className="px-4 py-3">{client.status==="INVITED"&&<Button size="xs" variant="outline" disabled={resending===client.id} onClick={()=>void resend(client.id)}>Resend invite</Button>}<Button size="xs" variant="ghost" disabled={client.status==="REVOKED"||revoking===client.id} onClick={()=>void revoke(client.id)}><UserX className="mr-1 h-3.5 w-3.5"/>Revoke</Button></td></tr>)}</tbody></table></div>}
   </div>
  </AccountantLayout>
 )
}
