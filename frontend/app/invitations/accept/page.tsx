"use client"

import { useState } from "react"
import Link from "next/link"
import { useSearchParams,useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Alert } from "@/components/feedback/alert"
import { apiRequest,type ApiMeResponse } from "@/lib/api"
import { useWorkspaceStore } from "@/lib/workspace-store"
import { CheckCircle2,ShieldCheck } from "lucide-react"

export default function AcceptAccountantInvitationPage(){
 const params=useSearchParams(),router=useRouter()
 const token=params.get("token")||""
 const authenticated=useWorkspaceStore((state)=>state.isAuthenticated)
 const hydrate=useWorkspaceStore((state)=>state.hydrateFromServer)
 const [loading,setLoading]=useState(false),[accepted,setAccepted]=useState(false),[error,setError]=useState("")
 const accept=async()=>{
  setLoading(true);setError("")
  try{
   await apiRequest("/api/accountant/clients/invitations/accept",{method:"POST",body:{token}})
   const session=await apiRequest<ApiMeResponse>("/api/me");hydrate(session);setAccepted(true)
  }catch(err){setError(err instanceof Error?err.message:"Unable to accept invitation.")}
  finally{setLoading(false)}
 }
 const loginUrl=`/auth/login?next=${encodeURIComponent(`/invitations/accept?token=${token}`)}`
 return <main className="flex min-h-screen items-center justify-center bg-slate-50 p-6"><div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">{accepted?<><CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600"/><h1 className="mt-4 text-2xl font-bold">Invitation accepted</h1><p className="mt-2 text-sm text-gray-500">The accountant connection is now active for your business GSTIN.</p><Button className="mt-5" onClick={()=>router.push("/business/dashboard")}>Continue to business workspace</Button></>:<><ShieldCheck className="mx-auto h-12 w-12 text-blue-600"/><h1 className="mt-4 text-2xl font-bold">Accept accountant invitation</h1><p className="mt-2 text-sm text-gray-500">Sign in with the business account that owns the invited GSTIN. Acceptance grants the accountant workspace access to the connected organization records.</p>{error&&<Alert variant="error" className="mt-4 text-left">{error}</Alert>}{!token&&<Alert variant="error" className="mt-4 text-left">Invitation token is missing. Open the original invitation link.</Alert>}{authenticated?<Button className="mt-5 w-full" onClick={()=>void accept()} loading={loading} disabled={!token}>Accept invitation</Button>:<Link href={loginUrl}><Button className="mt-5 w-full" disabled={!token}>Sign in to accept</Button></Link>}</>}</div></main>
}
