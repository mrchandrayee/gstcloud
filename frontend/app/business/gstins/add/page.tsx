"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { BusinessLayout } from "@/components/layout/business/layout"
import { PageHeader } from "@/components/business/page-header"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"
import { Alert } from "@/components/feedback/alert"
import { apiRequest } from "@/lib/api"
import { useWorkspaceStore } from "@/lib/workspace-store"
import { ArrowLeft, Save } from "lucide-react"

const states=[
{value:"01",label:"Jammu and Kashmir"},{value:"02",label:"Himachal Pradesh"},{value:"03",label:"Punjab"},{value:"04",label:"Chandigarh"},{value:"05",label:"Uttarakhand"},{value:"06",label:"Haryana"},{value:"07",label:"Delhi"},{value:"08",label:"Rajasthan"},{value:"09",label:"Uttar Pradesh"},{value:"10",label:"Bihar"},{value:"11",label:"Sikkim"},{value:"12",label:"Arunachal Pradesh"},{value:"13",label:"Nagaland"},{value:"14",label:"Manipur"},{value:"15",label:"Mizoram"},{value:"16",label:"Tripura"},{value:"17",label:"Meghalaya"},{value:"18",label:"Assam"},{value:"19",label:"West Bengal"},{value:"20",label:"Jharkhand"},{value:"21",label:"Odisha"},{value:"22",label:"Chhattisgarh"},{value:"23",label:"Madhya Pradesh"},{value:"24",label:"Gujarat"},{value:"26",label:"Dadra and Nagar Haveli and Daman and Diu"},{value:"27",label:"Maharashtra"},{value:"29",label:"Karnataka"},{value:"30",label:"Goa"},{value:"31",label:"Lakshadweep"},{value:"32",label:"Kerala"},{value:"33",label:"Tamil Nadu"},{value:"34",label:"Puducherry"},{value:"35",label:"Andaman and Nicobar Islands"},{value:"36",label:"Telangana"},{value:"37",label:"Andhra Pradesh"},{value:"38",label:"Ladakh"}
]

export default function AddGstinPage(){
  const router=useRouter()
  const organizationId=useWorkspaceStore((state)=>state.activeWorkspace?.membership.organizationId)
  const [gstin,setGstin]=useState("")
  const [legalName,setLegalName]=useState("")
  const [tradeName,setTradeName]=useState("")
  const [stateCode,setStateCode]=useState("")
  const [registrationType,setRegistrationType]=useState("REGULAR")
  const [saving,setSaving]=useState(false)
  const [error,setError]=useState("")
  const [saved,setSaved]=useState(false)
  const submit=async(event:React.FormEvent)=>{
    event.preventDefault()
    if(!organizationId){setError("No active organization workspace.");return}
    setSaving(true);setError("")
    try{
      await apiRequest("/api/gstins",{method:"POST",body:{organizationId,gstin,legalName,tradeName:tradeName||undefined,stateCode,registrationType}})
      setSaved(true)
    }catch(err){setError(err instanceof Error?err.message:"Unable to save GSTIN.")}
    finally{setSaving(false)}
  }
  return(
    <BusinessLayout breadcrumbs={[{label:"Dashboard",href:"/business/dashboard"},{label:"GSTIN Management",href:"/business/gstins"},{label:"Add GSTIN"}]}>
      <PageHeader title="Add GSTIN" subtitle="Save the registration details for your organization. Government verification is a separate provider-backed step."/>
      <div className="mx-auto max-w-2xl rounded-xl border border-gray-200 bg-white p-6">
        {saved?<div className="space-y-4"><Alert variant="success" title="GSTIN saved">The registration is stored as UNVERIFIED. Do not treat it as verified until a live GSTN/GSP response is connected.</Alert><div className="flex gap-3"><Button onClick={()=>router.push("/business/gstins")}>View GSTINs</Button><Button variant="outline" onClick={()=>{setSaved(false);setGstin("");setLegalName("");setTradeName("");setStateCode("")}}>Add another</Button></div></div>:<form onSubmit={submit} className="space-y-4">
          {error&&<Alert variant="error">{error}</Alert>}
          <Input label="GSTIN" required maxLength={15} value={gstin} onChange={(event)=>setGstin(event.target.value.toUpperCase().replace(/\s/g,""))} placeholder="29ABCDE1234F1Z5"/>
          <Input label="Legal name as per registration" required value={legalName} onChange={(event)=>setLegalName(event.target.value)} placeholder="Legal entity name"/>
          <Input label="Trade name (optional)" value={tradeName} onChange={(event)=>setTradeName(event.target.value)} placeholder="Trade name"/>
          <Select label="State / Union Territory" required value={stateCode} onChange={(event)=>setStateCode(event.target.value)} options={[{value:"",label:"Select state"},...states]}/>
          <Select label="Registration type" value={registrationType} onChange={(event)=>setRegistrationType(event.target.value)} options={[{value:"REGULAR",label:"Regular"},{value:"COMPOSITION",label:"Composition"},{value:"SEZ",label:"SEZ"},{value:"CASUAL",label:"Casual taxable person"}]}/>
          <Alert variant="info">This form validates the GSTIN format and state-code match. It does not query the GST portal or confirm the legal name against government records.</Alert>
          <div className="flex items-center justify-between pt-2"><Link href="/business/gstins" className="inline-flex items-center gap-2 text-sm text-gray-600"><ArrowLeft className="h-4 w-4"/>Back</Link><Button type="submit" loading={saving}><Save className="mr-2 h-4 w-4"/>Save GSTIN</Button></div>
        </form>}
      </div>
    </BusinessLayout>
  )
}
