"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Alert } from "@/components/feedback/alert"
import { apiRequest, type ApiMeResponse } from "@/lib/api"
import { useWorkspaceStore } from "@/lib/workspace-store"

export default function PlatformBootstrapPage(){
 const router=useRouter()
 const hydrate=useWorkspaceStore((state)=>state.hydrateFromServer)
 const [token,setToken]=useState("")
 const [organizationName,setOrganizationName]=useState("IAPFSAI Platform Administration")
 const [loading,setLoading]=useState(false)
 const [error,setError]=useState("")
 const submit=async(event:React.FormEvent)=>{
  event.preventDefault();setLoading(true);setError("")
  try{
   await apiRequest("/api/admin/bootstrap",{method:"POST",body:{bootstrapToken:token,organizationName}})
   const session=await apiRequest<ApiMeResponse>("/api/me")
   hydrate(session)
   router.push("/admin/dashboard")
  }catch(err){setError(err instanceof Error?err.message:"Unable to bootstrap administrator workspace.")}
  finally{setLoading(false)}
 }
 return <main className="flex min-h-screen items-center justify-center bg-slate-50 p-6"><div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-8 shadow-sm"><h1 className="text-2xl font-bold">Platform administrator setup</h1><p className="mt-2 text-sm text-slate-500">One-time bootstrap. Sign in with a verified account first, then provide the secret configured by the platform operator.</p>{error&&<Alert variant="error" className="mt-4">{error}</Alert>}<form onSubmit={submit} className="mt-6 space-y-4"><Input label="Bootstrap secret" type="password" required value={token} onChange={(event)=>setToken(event.target.value)}/><Input label="Administration organization name" required value={organizationName} onChange={(event)=>setOrganizationName(event.target.value)}/><Button type="submit" loading={loading}>Create first super-admin workspace</Button></form></div></main>
}
