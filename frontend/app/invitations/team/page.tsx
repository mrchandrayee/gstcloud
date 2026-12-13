"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter,useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Alert } from "@/components/feedback/alert"
import { apiRequest,type ApiMeResponse } from "@/lib/api"
import { useWorkspaceStore } from "@/lib/workspace-store"
import { CheckCircle2,ShieldCheck } from "lucide-react"

export default function AcceptWorkspaceInvitationPage(){
 const params=useSearchParams(),router=useRouter(),token=params.get("token")||""
 const authenticated=useWorkspaceStore((state)=>state.isAuthenticated),hydrate=useWorkspaceStore((state)=>state.hydrateFromServer),logout=useWorkspaceStore((state)=>state.logout)
 const [loading,setLoading]=useState(false),[accepted,setAccepted]=useState(false),[error,setError]=useState("")
 const accept=async()=>{setLoading(true);setError("");try{await apiRequest("/api/organizations/invitations/accept",{method:"POST",body:{token}});const session=await apiRequest<ApiMeResponse>("/api/me");hydrate(session);setAccepted(true)}catch(err){setError(err instanceof Error?err.message:"Unable to accept workspace invitation.")}finally{setLoading(false)}}
 const loginUrl=`/auth/login?next=${encodeURIComponent(`/invitations/team?token=${token}`)}`
 return <main className="flex min-h-screen items-center justify-center bg-slate-50 p-6"><div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">{accepted?<><CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600"/><h1 className="mt-4 text-2xl font-bold">Workspace invitation accepted</h1><p className="mt-2 text-sm text-gray-500">The organization membership is now active.</p><Button className="mt-5" onClick={()=>router.push("/workspace-select")}>Open workspace selector</Button></>:<><ShieldCheck className="mx-auto h-12 w-12 text-blue-600"/><h1 className="mt-4 text-2xl font-bold">Accept workspace invitation</h1><p className="mt-2 text-sm text-gray-500">Sign in using the exact email address to which this invitation was sent. Your role and workspace permissions will be applied after acceptance.</p>{error&&<Alert variant="error" className="mt-4 text-left">{error}</Alert>}{!token&&<Alert variant="error" className="mt-4 text-left">Invitation token is missing. Open the original invitation email link.</Alert>}{authenticated?<><Button className="mt-5 w-full" onClick={()=>void accept()} loading={loading} disabled={!token}>Accept invitation</Button><Button variant="outline" className="mt-2 w-full" onClick={()=>{logout();router.replace(loginUrl)}}>Sign out and use invited email</Button></>:<Link href={loginUrl}><Button className="mt-5 w-full" disabled={!token}>Sign in to accept</Button></Link>}</>}</div></main>
}
