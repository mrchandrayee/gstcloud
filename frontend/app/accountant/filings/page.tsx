"use client"

import { useCallback,useEffect,useState } from "react"
import { AccountantLayout } from "@/components/layout/accountant/layout"
import { PageHeader } from "@/components/business/page-header"
import { Button } from "@/components/ui/button"
import { Select } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Alert } from "@/components/feedback/alert"
import { apiRequest } from "@/lib/api"
import { useWorkspaceStore } from "@/lib/workspace-store"
import { FileText,RefreshCw,Download } from "lucide-react"

type Client={id:string;client_name:string;client_gstin:string;status:string;client_organization_id:string|null}
type Gstin={id:string;gstin:string;legal_name:string;state_code:string;status:string}
type Draft={id:string;return_type:string;return_period:string;status:string;source_invoice_count:number;taxable_value:number;cgst:number;sgst:number;igst:number;cess:number;payload_json:string;gstin:string;created_at:string}

export default function AccountantFilingsPage(){
 const accountantOrgId=useWorkspaceStore((state)=>state.activeWorkspace?.membership.organizationId)
 const [clients,setClients]=useState<Client[]>([])
 const [clientId,setClientId]=useState("")
 const [organizationId,setOrganizationId]=useState("")
 const [gstins,setGstins]=useState<Gstin[]>([])
 const [gstinId,setGstinId]=useState("")
 const [returnType,setReturnType]=useState("GSTR1")
 const [period,setPeriod]=useState(new Date().toISOString().slice(0,7))
 const [drafts,setDrafts]=useState<Draft[]>([])
 const [selectedDraft,setSelectedDraft]=useState<Draft|null>(null)
 const [loading,setLoading]=useState(true)
 const [generating,setGenerating]=useState(false)
 const [error,setError]=useState("")
 const loadClients=useCallback(async()=>{
  if(!accountantOrgId)return
  setLoading(true)
  try{const result=await apiRequest<{success:true;clients:Client[]}>(`/api/accountant/clients?organizationId=${encodeURIComponent(accountantOrgId)}`);const active=result.clients.filter((client)=>client.status==="ACTIVE"&&client.client_organization_id);setClients(active);if(active[0])setClientId(active[0].id)}
  catch(err){setError(err instanceof Error?err.message:"Unable to load delegated clients.")}
  finally{setLoading(false)}
 },[accountantOrgId])
 useEffect(()=>{void loadClients()},[loadClients])
 useEffect(()=>{
  if(!clientId)return
  let active=true
  setGstins([]);setGstinId("");setDrafts([]);setSelectedDraft(null)
  apiRequest<{success:true;gstins:Gstin[];organizationId:string}>(`/api/accountant/clients/${clientId}/gstins`)
   .then((result)=>{if(active){setGstins(result.gstins);setOrganizationId(result.organizationId);if(result.gstins[0])setGstinId(result.gstins[0].id)}})
   .catch((err)=>{if(active)setError(err instanceof Error?err.message:"Unable to load client GSTINs.")})
  return()=>{active=false}
 },[clientId])
 const loadDrafts=useCallback(async()=>{
  if(!organizationId||!clientId)return
  try{const params=new URLSearchParams({organizationId,accountantClientId:clientId});const result=await apiRequest<{success:true;drafts:Draft[]}>(`/api/returns/drafts?${params}`);setDrafts(result.drafts)}
  catch(err){setError(err instanceof Error?err.message:"Unable to load return drafts.")}
 },[organizationId,clientId])
 useEffect(()=>{void loadDrafts()},[loadDrafts])
 const generate=async()=>{
  if(!clientId||!organizationId||!gstinId||!period){setError("Select an active delegated client, GSTIN and return period.");return}
  setGenerating(true);setError("");setSelectedDraft(null)
  try{
   const result=await apiRequest<{success:true;draft:Draft;message:string}>("/api/returns/drafts",{method:"POST",body:{organizationId,gstRegistrationId:gstinId,returnType,returnPeriod:period.replace("-",""),accountantClientId:clientId}})
   setSelectedDraft(result.draft);await loadDrafts()
  }catch(err){setError(err instanceof Error?err.message:"Unable to prepare return draft.")}
  finally{setGenerating(false)}
 }
 const download=()=>{
  if(!selectedDraft)return
  const blob=new Blob([selectedDraft.payload_json],{type:"application/json"})
  const url=URL.createObjectURL(blob)
  const anchor=document.createElement("a");anchor.href=url;anchor.download=`${selectedDraft.return_type}_DRAFT_${selectedDraft.return_period}.json`;anchor.click();URL.revokeObjectURL(url)
 }
 return(
  <AccountantLayout breadcrumbs={[{label:"Dashboard",href:"/accountant/dashboard"},{label:"Return preparation"}]}>
   <PageHeader title="GST return preparation" subtitle="Prepare draft summaries from issued invoices of clients who accepted your delegation."/>
   {error&&<Alert variant="error" className="mb-4">{error}</Alert>}
   <Alert variant="warning" className="mb-5">This generates an internal GSTR-1 / GSTR-3B preparation draft only. It does not validate statutory eligibility, reconcile GSTR-2B, calculate ITC, or file with GSTN.</Alert>
   <section className="rounded-xl border border-gray-200 bg-white p-5">
    <h2 className="mb-4 font-semibold">Generate a return draft</h2>
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
     <Select label="Accepted client" value={clientId} onChange={(e)=>setClientId(e.target.value)} options={[{value:"",label:loading?"Loading clients…":"Select client"},...clients.map(c=>({value:c.id,label:`${c.client_name} — ${c.client_gstin}`}))]}/>
     <Select label="Client GSTIN" value={gstinId} onChange={(e)=>setGstinId(e.target.value)} options={[{value:"",label:"Select GSTIN"},...gstins.map(g=>({value:g.id,label:`${g.gstin} — ${g.legal_name}`}))]}/>
     <Select label="Return type" value={returnType} onChange={(e)=>setReturnType(e.target.value)} options={[{value:"GSTR1",label:"GSTR-1"},{value:"GSTR3B",label:"GSTR-3B summary"}]}/>
     <Input label="Return period" type="month" required value={period} onChange={(e)=>setPeriod(e.target.value)}/>
    </div>
    <Button className="mt-4" onClick={()=>void generate()} loading={generating} disabled={!clientId||!gstinId||!period}><FileText className="mr-2 h-4 w-4"/>Generate draft</Button>
   </section>
   {selectedDraft&&<section className="mt-5 rounded-xl border border-gray-200 bg-white p-5"><div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-semibold">Draft generated</h2><p className="mt-1 text-xs text-gray-500">{selectedDraft.return_type} · {selectedDraft.return_period} · {selectedDraft.source_invoice_count} issued invoices</p></div><Button size="sm" variant="outline" onClick={download}><Download className="mr-2 h-4 w-4"/>Download draft JSON</Button></div><div className="mt-4 grid gap-3 sm:grid-cols-4">{[["Taxable value",selectedDraft.taxable_value],["CGST",selectedDraft.cgst],["SGST",selectedDraft.sgst],["IGST",selectedDraft.igst]].map(([label,value])=><div key={String(label)} className="rounded-lg bg-slate-50 p-3"><p className="text-xs text-gray-500">{label}</p><p className="mt-1 font-semibold">₹{Number(value).toLocaleString("en-IN",{minimumFractionDigits:2})}</p></div>)}</div><pre className="mt-4 max-h-80 overflow-auto rounded-lg bg-slate-950 p-4 text-xs text-emerald-200">{JSON.stringify(JSON.parse(selectedDraft.payload_json),null,2)}</pre></section>}
   <section className="mt-5 overflow-hidden rounded-xl border border-gray-200 bg-white"><div className="flex items-center justify-between border-b p-4"><h2 className="font-semibold">Saved return drafts</h2><Button size="xs" variant="outline" onClick={()=>void loadDrafts()}><RefreshCw className="mr-1 h-3.5 w-3.5"/>Refresh</Button></div>{drafts.length===0?<p className="p-8 text-center text-sm text-gray-500">No return drafts for the selected client.</p>:<div className="divide-y">{drafts.map(draft=><button key={draft.id} onClick={()=>setSelectedDraft(draft)} className="flex w-full items-center justify-between p-4 text-left hover:bg-gray-50"><div><p className="font-medium">{draft.return_type} · {draft.return_period}</p><p className="text-xs text-gray-500">{draft.gstin} · {draft.source_invoice_count} invoices · {draft.status}</p></div><span className="text-sm font-semibold">₹{Number(draft.taxable_value).toLocaleString("en-IN")}</span></button>)}</div>}</section>
  </AccountantLayout>
 )
}
