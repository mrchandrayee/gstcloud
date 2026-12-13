"use client"

import { useCallback, useEffect, useState } from "react"
import Link from "next/link"
import { BusinessLayout } from "@/components/layout/business/layout"
import { PageHeader } from "@/components/business/page-header"
import { Button } from "@/components/ui/button"
import { Alert } from "@/components/feedback/alert"
import { apiRequest } from "@/lib/api"
import { useWorkspaceStore } from "@/lib/workspace-store"
import { Building2, Plus, RefreshCw, ShieldAlert } from "lucide-react"

type GstinRecord = { id:string; gstin:string; legal_name:string; trade_name:string|null; state_code:string; registration_type:string; status:string; created_at:string }

export default function BusinessGstinsPage() {
  const activeWorkspace=useWorkspaceStore((state)=>state.activeWorkspace)
  const organizationId=activeWorkspace?.membership.organizationId
  const [gstins,setGstins]=useState<GstinRecord[]>([])
  const [loading,setLoading]=useState(true)
  const [error,setError]=useState("")
  const [verifying,setVerifying]=useState<string|null>(null)
  const load=useCallback(async()=>{
    if(!organizationId)return
    setLoading(true);setError("")
    try{const result=await apiRequest<{success:true;gstins:GstinRecord[]}>(`/api/gstins?organizationId=${encodeURIComponent(organizationId)}`);setGstins(result.gstins)}
    catch(err){setError(err instanceof Error?err.message:"Unable to load GSTIN registrations.")}
    finally{setLoading(false)}
  },[organizationId])
  useEffect(()=>{void load()},[load])
  const verify=async(id:string)=>{
    setVerifying(id);setError("")
    try{await apiRequest(`/api/gstins/${id}/verify`,{method:"POST"})}
    catch(err){setError(err instanceof Error?err.message:"Live GSTIN verification is not configured.")}
    finally{setVerifying(null)}
  }
  return(
    <BusinessLayout breadcrumbs={[{label:"Dashboard",href:"/business/dashboard"},{label:"GSTIN Management"}]}>
      <PageHeader title="GSTIN Management" subtitle="GST registrations saved against your organization." actions={<Link href="/business/gstins/add"><Button size="sm"><Plus className="mr-1 h-4 w-4"/>Add GSTIN</Button></Link>}/>
      {error&&<Alert variant="warning" className="mb-4">{error}</Alert>}
      <div className="mb-4 flex items-center justify-between rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900"><div className="flex items-center gap-2"><ShieldAlert className="h-5 w-5"/><span>Saved GSTINs are unverified until an approved GSTN/GSP lookup is configured.</span></div><Button variant="outline" size="sm" onClick={()=>void load()} disabled={loading}><RefreshCw className="mr-2 h-4 w-4"/>Refresh</Button></div>
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        {loading?<div className="p-10 text-center text-sm text-gray-500">Loading registrations…</div>:gstins.length===0?<div className="p-10 text-center"><Building2 className="mx-auto h-8 w-8 text-gray-300"/><p className="mt-3 font-semibold">No GSTIN registered</p><p className="mt-1 text-sm text-gray-500">Add a GSTIN to start creating invoices.</p><Link href="/business/gstins/add"><Button className="mt-4"><Plus className="mr-1 h-4 w-4"/>Add GSTIN</Button></Link></div>:<div className="divide-y divide-gray-100">{gstins.map((g)=> <div key={g.id} className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between"><div><p className="font-mono text-sm font-semibold text-gray-900">{g.gstin}</p><p className="mt-1 text-sm text-gray-700">{g.legal_name}</p><p className="text-xs text-gray-500">{g.trade_name||"—"} · State code {g.state_code} · {g.registration_type}</p></div><div className="flex items-center gap-2"><span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">{g.status}</span><Button size="sm" variant="outline" onClick={()=>void verify(g.id)} loading={verifying===g.id}>Verify with GSTN</Button></div></div>)}</div>}
      </div>
    </BusinessLayout>
  )
}
