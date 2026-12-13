"use client"

import { useState } from "react"
import Link from "next/link"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Alert } from "@/components/feedback/alert"
import { apiRequest } from "@/lib/api"
import { ArrowLeft,Mail } from "lucide-react"

export default function ForgotPasswordPage(){
 const [email,setEmail]=useState(""),[submitted,setSubmitted]=useState(false),[loading,setLoading]=useState(false),[error,setError]=useState("")
 const submit=async(event:React.FormEvent)=>{
  event.preventDefault();setLoading(true);setError("")
  try{await apiRequest("/api/auth/forgot-password",{method:"POST",body:{email}});setSubmitted(true)}
  catch(err){setError(err instanceof Error?err.message:"Unable to submit password reset request.")}
  finally{setLoading(false)}
 }
 return <main className="flex min-h-screen items-center justify-center bg-gray-50 p-6"><div className="w-full max-w-sm rounded-2xl border border-gray-200 bg-white p-8 shadow-sm"><Link href="/" className="mb-7 inline-flex items-center gap-2"><span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#1E3A5F] font-black text-white">IA</span><span className="font-bold">IAPFSAI GST Cloud</span></Link>{submitted?<div className="space-y-4 text-center"><Mail className="mx-auto h-10 w-10 text-blue-600"/><h1 className="text-xl font-bold">Check your email</h1><p className="text-sm text-gray-500">If an active account exists for {email}, a password reset link will be sent.</p><Link href="/auth/login" className="inline-flex items-center gap-2 text-sm text-blue-600"><ArrowLeft className="h-4 w-4"/>Back to sign in</Link></div>:<><h1 className="text-xl font-bold">Reset your password</h1><p className="mb-5 mt-2 text-sm text-gray-500">Enter your registered email address. We will send a single-use reset link if an account exists.</p>{error&&<Alert variant="error" className="mb-4">{error}</Alert>}<form onSubmit={submit} className="space-y-4"><Input label="Email address" type="email" required value={email} onChange={(e)=>setEmail(e.target.value)} autoComplete="email"/><Button type="submit" className="w-full" loading={loading}>Send reset link</Button></form><Link href="/auth/login" className="mt-5 flex items-center justify-center gap-2 text-sm text-gray-500"><ArrowLeft className="h-4 w-4"/>Back to sign in</Link></>}</div></main>
}
