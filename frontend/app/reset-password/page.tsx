"use client"

import { useState } from "react"
import { useRouter,useSearchParams } from "next/navigation"
import { apiRequest } from "@/lib/api"
import { Button } from "@/components/ui/button"
import { Alert } from "@/components/feedback/alert"
import { Input } from "@/components/ui/input"
import { Lock } from "lucide-react"

export default function ResetPasswordPage(){
 const router=useRouter(),params=useSearchParams(),token=params.get("token")||""
 const [password,setPassword]=useState(""),[confirm,setConfirm]=useState(""),[loading,setLoading]=useState(false),[error,setError]=useState("")
 const submit=async(event:React.FormEvent)=>{
  event.preventDefault();setError("")
  if(!token){setError("Reset token is missing. Request a new password reset link.");return}
  if(password.length<12){setError("Password must contain at least 12 characters.");return}
  if(password!==confirm){setError("Passwords do not match.");return}
  setLoading(true)
  try{await apiRequest("/api/auth/reset-password",{method:"POST",body:{token,password}});router.replace("/auth/login?passwordReset=1")}
  catch(err){setError(err instanceof Error?err.message:"Unable to reset password.")}
  finally{setLoading(false)}
 }
 return <main className="flex min-h-screen items-center justify-center bg-slate-50 p-6"><div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm"><div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600"><Lock className="h-6 w-6"/></div><h1 className="mt-4 text-2xl font-bold">Create a new password</h1><p className="mt-2 text-sm text-gray-500">Use at least 12 characters. Reset links are single-use and expire after one hour.</p>{error&&<Alert variant="error" className="mt-4">{error}</Alert>}<form onSubmit={submit} className="mt-5 space-y-4"><Input label="New password" type="password" required minLength={12} value={password} onChange={(e)=>setPassword(e.target.value)} autoComplete="new-password"/><Input label="Confirm password" type="password" required minLength={12} value={confirm} onChange={(e)=>setConfirm(e.target.value)} autoComplete="new-password"/><Button type="submit" className="w-full" loading={loading}>Update password</Button></form></div></main>
}
