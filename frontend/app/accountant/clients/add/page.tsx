"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { AccountantLayout } from "@/components/layout/accountant/layout"
import { PageHeader } from "@/components/business/page-header"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"
import { Alert } from "@/components/feedback/alert"
import { apiRequest } from "@/lib/api"
import { useWorkspaceStore } from "@/lib/workspace-store"
import { ArrowLeft, Send } from "lucide-react"

const states=[{value:"01",label:"Jammu and Kashmir"},{value:"02",label:"Himachal Pradesh"},{value:"03",label:"Punjab"},{value:"04",label:"Chandigarh"},{value:"05",label:"Uttarakhand"},{value:"06",label:"Haryana"},{value:"07",label:"Delhi"},{value:"08",label:"Rajasthan"},{value:"09",label:"Uttar Pradesh"},{value:"10",label:"Bihar"},{value:"19",label:"West Bengal"},{value:"20",label:"Jharkhand"},{value:"21",label:"Odisha"},{value:"22",label:"Chhattisgarh"},{value:"23",label:"Madhya Pradesh"},{value:"24",label:"Gujarat"},{value:"27",label:"Maharashtra"},{value:"29",label:"Karnataka"},{value:"30",label:"Goa"},{value:"32",label:"Kerala"},{value:"33",label:"Tamil Nadu"},{value:"36",label:"Telangana"},{value:"37",label:"Andhra Pradesh"}]

export default function AddAccountantClientPage(){
 const router=useRouter()
 const organizationId=useWorkspaceStore((state)=>state.activeWorkspace?.membership.organizationId)
 const [clientName,setClientName]=useState("")
 const [clientGstin,setClientGstin]=useState("")
 const [clientEmail,setClientEmail]=useState("")
 const [clientMobile,setClientMobile]=useState("")
 const [clientStateCode,setClientStateCode]=useState("")
 const [loading,setLoading]=useState(false)
 const [error,setError]=useState("")
 const [result,setResult]=useState("")
 const submit=async(event:React.FormEvent)=>{
  event.preventDefault()
  if(!organizationId){setError("No active accountant workspace.");return}
  setLoading(true);setError("");setResult("")
  try{
   const response=await apiRequest<{success:true;emailDelivery:string;message:string}>("/api/accountant/clients",{method:"POST",body:{organizationId,clientName,clientGstin,clientEmail,clientMobile:clientMobile||undefined,clientStateCode}})
   setResult(response.message)
  }catch(err){setError(err instanceof Error?err.message:"Unable to invite client.")}
  finally{setLoading(false)}
 }
 return(
  <AccountantLayout breadcrumbs={[{label:"Dashboard",href:"/accountant/dashboard"},{label:"Clients",href:"/accountant/clients"},{label:"Invite client"}]}>
   <PageHeader title="Invite a client" subtitle="Create a client record and send a secure consent invitation."/>
   <div className="mx-auto max-w-2xl rounded-xl border border-gray-200 bg-white p-6">
    {error&&<Alert variant="error" className="mb-4">{error}</Alert>}
    {result?<div className="space-y-4"><Alert variant="info">{result}</Alert><p className="text-sm text-gray-500">The client remains in INVITED status until the business owner accepts the invitation.</p><div className="flex gap-3"><Button onClick={()=>router.push("/accountant/clients")}>Back to clients</Button><Button variant="outline" onClick={()=>{setResult("");setClientName("");setClientGstin("");setClientEmail("");setClientMobile("");setClientStateCode("")}}>Invite another</Button></div></div>:<form onSubmit={submit} className="space-y-4">
     <Input label="Business / legal name" required value={clientName} onChange={(e)=>setClientName(e.target.value)}/>
     <Input label="Client GSTIN" required maxLength={15} value={clientGstin} onChange={(e)=>setClientGstin(e.target.value.toUpperCase().replace(/\s/g,""))}/>
     <Input label="Client email" type="email" required value={clientEmail} onChange={(e)=>setClientEmail(e.target.value)}/>
     <Input label="Mobile (optional)" type="tel" value={clientMobile} onChange={(e)=>setClientMobile(e.target.value)}/>
     <Select label="GST state" required value={clientStateCode} onChange={(e)=>setClientStateCode(e.target.value)} options={[{value:"",label:"Select state"},...states]}/>
     <Alert variant="warning">An invitation email provider must be configured. Without successful delivery, the record is saved but the client cannot accept access yet.</Alert>
     <div className="flex items-center justify-between pt-2"><Link href="/accountant/clients" className="inline-flex items-center gap-2 text-sm text-gray-600"><ArrowLeft className="h-4 w-4"/>Back</Link><Button type="submit" loading={loading}><Send className="mr-2 h-4 w-4"/>Create invitation</Button></div>
    </form>}
   </div>
  </AccountantLayout>
 )
}
