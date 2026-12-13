"use client"

import { useEffect,useState } from "react"
import { BusinessLayout } from "@/components/layout/business/layout"
import { PageHeader } from "@/components/business/page-header"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"
import { Alert } from "@/components/feedback/alert"
import { apiRequest } from "@/lib/api"
import { useWorkspaceStore } from "@/lib/workspace-store"
import { Save } from "lucide-react"
import { GST_STATES } from "@/lib/gst-reference"

const states=GST_STATES
type Organization={id:string;name:string;legal_name:string;state_code:string}
export default function CompanySettingsPage(){
 const organizationId=useWorkspaceStore((state)=>state.activeWorkspace?.membership.organizationId)
 const [form,setForm]=useState({name:"",legalName:"",stateCode:""})
 const [loading,setLoading]=useState(true),[saving,setSaving]=useState(false),[error,setError]=useState(""),[saved,setSaved]=useState(false)
 useEffect(()=>{if(!organizationId)return;let active=true;apiRequest<{success:true;organization:Organization}>(`/api/organizations/${organizationId}`).then((result)=>{if(active)setForm({name:result.organization.name,legalName:result.organization.legal_name,stateCode:result.organization.state_code})}).catch((err)=>{if(active)setError(err instanceof Error?err.message:"Unable to load organization profile.")}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[organizationId])
 const submit=async(event:React.FormEvent)=>{event.preventDefault();if(!organizationId)return;setSaving(true);setError("");setSaved(false);try{await apiRequest(`/api/organizations/${organizationId}`,{method:"PATCH",body:form});setSaved(true)}catch(err){setError(err instanceof Error?err.message:"Unable to save organization profile.")}finally{setSaving(false)}}
 return <BusinessLayout breadcrumbs={[{label:"Dashboard",href:"/business/dashboard"},{label:"Settings",href:"/business/settings"},{label:"Company profile"}]}><PageHeader title="Company profile" subtitle="Organization details used by your GST workspace."/><div className="max-w-2xl rounded-xl border border-gray-200 bg-white p-6">{error&&<Alert variant="error" className="mb-4">{error}</Alert>}{saved&&<Alert variant="success" className="mb-4">Company profile saved.</Alert>}{loading?<p className="text-sm text-gray-500">Loading organization…</p>:<form onSubmit={submit} className="space-y-4"><Input label="Organization name" required value={form.name} onChange={(e)=>setForm({...form,name:e.target.value})}/><Input label="Legal name" required value={form.legalName} onChange={(e)=>setForm({...form,legalName:e.target.value})}/><Select label="Registered state" required value={form.stateCode} onChange={(e)=>setForm({...form,stateCode:e.target.value})} options={[{value:"",label:"Select state"},...states]}/><Button type="submit" loading={saving}><Save className="mr-2 h-4 w-4"/>Save changes</Button></form>}</div></BusinessLayout>
}
