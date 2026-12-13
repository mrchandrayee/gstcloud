"use client"

import { useCallback, useEffect, useState } from "react"
import Link from "next/link"
import { BusinessLayout } from "@/components/layout/business/layout"
import { PageHeader } from "@/components/business/page-header"
import { Button } from "@/components/ui/button"
import { Alert } from "@/components/feedback/alert"
import { apiRequest } from "@/lib/api"
import { useWorkspaceStore } from "@/lib/workspace-store"
import { Plus, RefreshCw, Truck } from "lucide-react"

type EwayBill={id:string;document_number:string;document_date:string;supply_type:string;transport_mode:string;vehicle_number:string|null;transporter_id:string|null;distance_km:number;status:string;ewb_number:string|null;created_at:string}

export default function EwayBillsPage(){
  const organizationId=useWorkspaceStore((state)=>state.activeWorkspace?.membership.organizationId)
  const [rows,setRows]=useState<EwayBill[]>([])
  const [loading,setLoading]=useState(true)
  const [error,setError]=useState("")
  const load=useCallback(async()=>{
    if(!organizationId)return
    setLoading(true);setError("")
    try{const result=await apiRequest<{success:true;ewayBills:EwayBill[]}>(`/api/eway-bills?organizationId=${encodeURIComponent(organizationId)}`);setRows(result.ewayBills)}
    catch(err){setError(err instanceof Error?err.message:"Unable to load e-way bill records.")}
    finally{setLoading(false)}
  },[organizationId])
  useEffect(()=>{void load()},[load])
  return(
    <BusinessLayout breadcrumbs={[{label:"Dashboard",href:"/business/dashboard"},{label:"E-Way Bills"}]}>
      <PageHeader title="E-Way Bills" subtitle="Track e-way bill drafts stored for your organization." actions={<Link href="/business/eway-bills/create"><Button size="sm"><Plus className="mr-1 h-4 w-4"/>Create draft</Button></Link>}/>
      <Alert variant="warning" className="mb-4">Live NIC / GSP generation, cancellation and vehicle updates are not connected. This module currently saves and tracks internal drafts only.</Alert>
      {error&&<Alert variant="error" className="mb-4">{error}</Alert>}
      <div className="mb-4 flex justify-end"><Button variant="outline" size="sm" onClick={()=>void load()} disabled={loading}><RefreshCw className={`mr-2 h-4 w-4 ${loading?"animate-spin":""}`}/>Refresh</Button></div>
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        {loading?<div className="p-10 text-center text-sm text-gray-500">Loading e-way bill drafts…</div>:rows.length===0?<div className="p-10 text-center"><Truck className="mx-auto h-8 w-8 text-gray-300"/><p className="mt-3 font-semibold">No e-way bill drafts</p><p className="mt-1 text-sm text-gray-500">Create a draft from an issued invoice.</p><Link href="/business/eway-bills/create"><Button className="mt-4"><Plus className="mr-1 h-4 w-4"/>Create draft</Button></Link></div>:<div className="overflow-x-auto"><table className="w-full text-sm"><thead className="bg-gray-50 text-left text-xs uppercase text-gray-500"><tr>{["Document","Date","Supply","Mode","Vehicle / transporter","Distance","Status","EWB No."].map(x=><th key={x} className="px-4 py-3">{x}</th>)}</tr></thead><tbody className="divide-y">{rows.map(row=><tr key={row.id}><td className="px-4 py-3 font-medium">{row.document_number}</td><td className="px-4 py-3">{row.document_date}</td><td className="px-4 py-3">{row.supply_type}</td><td className="px-4 py-3">{row.transport_mode}</td><td className="px-4 py-3">{row.vehicle_number||row.transporter_id||"—"}</td><td className="px-4 py-3">{row.distance_km} km</td><td className="px-4 py-3"><span className="rounded-full bg-slate-100 px-2 py-1 text-xs">{row.status}</span></td><td className="px-4 py-3">{row.ewb_number||"Not generated"}</td></tr>)}</tbody></table></div>}
      </div>
    </BusinessLayout>
  )
}
