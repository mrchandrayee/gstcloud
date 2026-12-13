"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { BusinessLayout } from "@/components/layout/business/layout"
import { PageHeader } from "@/components/business/page-header"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"
import { Alert } from "@/components/feedback/alert"
import { apiRequest } from "@/lib/api"
import { useWorkspaceStore } from "@/lib/workspace-store"
import { ArrowLeft, CheckCircle2, Truck } from "lucide-react"

type Invoice={id:string;invoice_number:string;invoice_date:string;status:string;grand_total:number}
type Draft={id:string;status:string;documentNumber:string;distanceKm:number;consignmentValue:number;threshold:{generalThresholdInr:number;exceedsGeneralThreshold:boolean;determination:'REVIEW_REQUIRED';note:string}}

export default function CreateEwayBillPage(){
  const organizationId=useWorkspaceStore((state)=>state.activeWorkspace?.membership.organizationId)
  const [invoices,setInvoices]=useState<Invoice[]>([])
  const [invoiceId,setInvoiceId]=useState("")
  const [supplyType,setSupplyType]=useState("OUTWARD")
  const [transportMode,setTransportMode]=useState("ROAD")
  const [vehicleNumber,setVehicleNumber]=useState("")
  const [transporterId,setTransporterId]=useState("")
  const [transporterName,setTransporterName]=useState("")
  const [distanceKm,setDistanceKm]=useState("1")
  const [loading,setLoading]=useState(true)
  const [saving,setSaving]=useState(false)
  const [error,setError]=useState("")
  const [draft,setDraft]=useState<Draft|null>(null)
  useEffect(()=>{
    if(!organizationId)return
    let active=true
    apiRequest<{success:true;invoices:Invoice[]}>(`/api/invoices?organizationId=${encodeURIComponent(organizationId)}`)
      .then((result)=>{if(active){const issued=result.invoices.filter((invoice)=>invoice.status==="ISSUED");setInvoices(issued);if(issued[0])setInvoiceId(issued[0].id)}})
      .catch((err)=>{if(active)setError(err instanceof Error?err.message:"Unable to load invoices.")})
      .finally(()=>{if(active)setLoading(false)})
    return()=>{active=false}
  },[organizationId])
  const submit=async(event:React.FormEvent)=>{
    event.preventDefault()
    if(!organizationId){setError("No active organization workspace.");return}
    setSaving(true);setError("")
    try{
      const result=await apiRequest<{success:true;ewayBill:Draft}>("/api/eway-bills",{method:"POST",body:{organizationId,invoiceId,supplyType,transportMode,vehicleNumber:vehicleNumber||undefined,transporterId:transporterId||undefined,transporterName:transporterName||undefined,distanceKm:Number(distanceKm)}})
      setDraft(result.ewayBill)
    }catch(err){setError(err instanceof Error?err.message:"Unable to save e-way bill draft.")}
    finally{setSaving(false)}
  }
  return(
    <BusinessLayout breadcrumbs={[{label:"Dashboard",href:"/business/dashboard"},{label:"E-Way Bills",href:"/business/eway-bills"},{label:"Create draft"}]}>
      <PageHeader title="Create E-Way Bill draft" subtitle="Prepare and save the transport details. This does not submit to NIC."/>
      <div className="mx-auto max-w-2xl rounded-xl border border-gray-200 bg-white p-6">
        {error&&<Alert variant="error" className="mb-4">{error}</Alert>}
        {draft?<div className="space-y-4"><CheckCircle2 className="h-10 w-10 text-emerald-600"/><h2 className="text-xl font-bold">Draft saved</h2><p className="text-sm text-gray-500">Draft ID: {draft.id} · Document: {draft.documentNumber} · {draft.distanceKm} km · Invoice value ₹{draft.consignmentValue.toLocaleString('en-IN')}</p><Alert variant="warning">General ₹50,000 Rule 138 threshold: {draft.threshold.exceedsGeneralThreshold?'exceeded':'not exceeded'}. This is an advisory only; verify exceptions, exemptions and State notifications before movement.</Alert><Alert variant="warning">The NIC/GSP adapter is not configured. No E-Way Bill number has been issued, and no government submission has occurred.</Alert><div className="flex gap-3"><Link href="/business/eway-bills"><Button>View drafts</Button></Link><Button variant="outline" onClick={()=>setDraft(null)}>Create another</Button></div></div>:<form onSubmit={submit} className="space-y-4">
          <div className="mb-2 flex items-center gap-2"><Truck className="h-5 w-5 text-blue-600"/><h2 className="font-semibold">Transport document</h2></div>
          <Select label="Issued invoice" required value={invoiceId} onChange={(event)=>setInvoiceId(event.target.value)} options={[{value:"",label:loading?"Loading invoices…":"Select issued invoice"},...invoices.map((invoice)=>({value:invoice.id,label:`${invoice.invoice_number} · ${invoice.invoice_date}`}))]}/>
          {!loading&&invoices.length===0&&<Alert variant="info">There are no issued invoices available. Create and issue an invoice record first.</Alert>}
          <div className="grid gap-4 sm:grid-cols-2">
            <Select label="Supply type" value={supplyType} onChange={(event)=>setSupplyType(event.target.value)} options={[{value:"OUTWARD",label:"Outward"},{value:"INWARD",label:"Inward"}]}/>
            <Select label="Transport mode" value={transportMode} onChange={(event)=>setTransportMode(event.target.value)} options={[{value:"ROAD",label:"Road"},{value:"RAIL",label:"Rail"},{value:"AIR",label:"Air"},{value:"SHIP",label:"Ship"}]}/>
            {transportMode==="ROAD"&&<Input label="Vehicle number" value={vehicleNumber} onChange={(event)=>setVehicleNumber(event.target.value.toUpperCase())} placeholder="KA01AB1234"/>}
            <Input label="Transporter ID (optional)" value={transporterId} onChange={(event)=>setTransporterId(event.target.value)}/>
            <Input label="Transporter name (optional)" value={transporterName} onChange={(event)=>setTransporterName(event.target.value)}/>
            <Input label="Approximate distance (km)" type="number" min="1" max="10000" required value={distanceKm} onChange={(event)=>setDistanceKm(event.target.value)}/>
          </div>
          <Alert variant="warning">A real E-Way Bill requires statutory document and transporter validations plus an approved NIC/GSP API connection. The current step saves an internal draft only.</Alert>
          <div className="flex items-center justify-between pt-2"><Link href="/business/eway-bills" className="inline-flex items-center gap-2 text-sm text-gray-600"><ArrowLeft className="h-4 w-4"/>Back</Link><Button type="submit" loading={saving} disabled={loading||!invoiceId||invoices.length===0}>Save draft</Button></div>
        </form>}
      </div>
    </BusinessLayout>
  )
}
