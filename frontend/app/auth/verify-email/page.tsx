"use client"

import { useEffect,useState } from "react"
import Link from "next/link"
import { useRouter,useSearchParams } from "next/navigation"
import { apiRequest } from "@/lib/api"
import { Button } from "@/components/ui/button"
import { Alert } from "@/components/feedback/alert"
import { CheckCircle,Mail,ShieldCheck } from "lucide-react"

export default function VerifyEmailPage(){
 const router=useRouter(),params=useSearchParams()
 const token=params.get("token")||"",email=params.get("email")||"",notice=params.get("notice")||""
 const [loading,setLoading]=useState(Boolean(token)),[verified,setVerified]=useState(false),[error,setError]=useState(""),[resending,setResending]=useState(false),[resent,setResent]=useState(false)
 useEffect(()=>{if(!token)return;let active=true;apiRequest("/api/auth/verify-email",{method:"POST",body:{token}}).then(()=>{if(active)setVerified(true)}).catch((err)=>{if(active)setError(err instanceof Error?err.message:"Verification link is invalid or expired.")}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[token])
 const resend=async()=>{if(!email){setError("Return to registration or sign in with the registered email address.");return}setResending(true);setError("");try{await apiRequest("/api/auth/resend-verification",{method:"POST",body:{email}});setResent(true)}catch(err){setError(err instanceof Error?err.message:"Unable to request a new verification link.")}finally{setResending(false)}}
 return <main className="flex min-h-screen items-center justify-center bg-gray-50 p-6"><div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm"><div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50">{verified?<CheckCircle className="h-7 w-7 text-emerald-600"/>:<Mail className="h-7 w-7 text-blue-600"/>}</div><h1 className="mt-4 text-xl font-bold">{verified?"Email verified":loading?"Verifying your email":"Verify your email address"}</h1><p className="mt-2 text-sm text-gray-500">{verified?"Your email is confirmed. You can now sign in.":loading?"Validating your single-use verification link.":"Open the secure verification link sent to your registered email address."}</p>{email&&<p className="mt-3 text-sm font-semibold">{email}</p>}{notice&&!verified&&<Alert variant="info" className="mt-4 text-left">{notice}</Alert>}{error&&<Alert variant="error" className="mt-4 text-left">{error}</Alert>}{resent&&<Alert variant="success" className="mt-4 text-left">If the account is pending verification, a new link has been sent.</Alert>}{!token&&!verified&&<Button className="mt-5 w-full" onClick={()=>void resend()} loading={resending} disabled={!email}>Resend verification link</Button>}{verified&&<Button className="mt-5 w-full" onClick={()=>router.push("/auth/login")}>Continue to sign in</Button>}<p className="mt-5 flex items-center justify-center gap-1 text-xs text-gray-400"><ShieldCheck className="h-3.5 w-3.5"/>Single-use secure email verification</p><Link href="/auth/login" className="mt-4 inline-block text-sm text-blue-600">Back to sign in</Link></div></main>
}
