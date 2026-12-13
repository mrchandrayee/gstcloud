"use client"

import { useState } from "react"
import { DeveloperLayout } from "@/components/layout/developer/layout"
import { PageHeader } from "@/components/business/page-header"
import { Button } from "@/components/ui/button"
import { Copy,ChevronDown,ChevronRight } from "lucide-react"

const sections=[
 {id:"authentication",title:"Authentication",body:"Pass your API key in the X-API-Key header. Keys are created in Developer → API Credentials and shown only once. Revoked keys stop authenticating immediately.",example:"curl https://gstapi.iapfsai.com/v1/gstins \\\n  -H 'X-API-Key: iapfsai_production_REPLACE_WITH_KEY'"},
 {id:"gstins",title:"List GSTIN registrations",body:"Returns GSTIN registration records stored under the organization associated with the API key. A record with status UNVERIFIED has not been verified against GSTN.",example:"curl https://gstapi.iapfsai.com/v1/gstins \\\n  -H 'X-API-Key: YOUR_API_KEY'"},
 {id:"invoices",title:"List invoices",body:"Returns invoice headers stored under the organization associated with the API key. Only records the key's organization can access are returned.",example:"curl https://gstapi.iapfsai.com/v1/invoices \\\n  -H 'X-API-Key: YOUR_API_KEY'"},
 {id:"scopes",title:"Available scopes",body:"gstins:read — read GSTIN registration records. invoices:read — read invoice records. No write scopes or government filing scopes are available.",example:"Create a key with only the minimum scopes required by your integration."},
 {id:"errors",title:"Error responses",body:"401 means the API key is missing, invalid or revoked. 403 means the key lacks the required scope. 5xx responses indicate a server or integration configuration issue.",example:'{"success":false,"error":"API key is invalid or revoked."}'},
]
export default function DeveloperDocsPage(){
 const [active,setActive]=useState("authentication"),[open,setOpen]=useState(true),[copied,setCopied]=useState(false)
 const section=sections.find(item=>item.id===active)||sections[0]
 const copy=async()=>{await navigator.clipboard.writeText(section.example);setCopied(true);setTimeout(()=>setCopied(false),1500)}
 return <DeveloperLayout breadcrumbs={[{label:"Dashboard",href:"/developer/dashboard"},{label:"API documentation"}]}><PageHeader title="API documentation" subtitle="Documentation for endpoints currently implemented and backed by the production database."/><div className="grid gap-5 lg:grid-cols-[240px_1fr]"><aside className="rounded-xl border bg-white p-3"><button onClick={()=>setOpen(!open)} className="flex w-full items-center justify-between px-2 py-2 text-sm font-semibold">IAPFSAI API v1{open?<ChevronDown className="h-4 w-4"/>:<ChevronRight className="h-4 w-4"/>}</button>{open&&sections.map(item=><button key={item.id} onClick={()=>setActive(item.id)} className={`mt-1 block w-full rounded-lg px-3 py-2 text-left text-sm ${active===item.id?"bg-blue-50 font-semibold text-blue-700":"text-gray-600 hover:bg-gray-50"}`}>{item.title}</button>)}</aside><article className="rounded-xl border bg-white p-6"><p className="text-xs font-semibold uppercase tracking-widest text-blue-600">IAPFSAI API · v1</p><h2 className="mt-2 text-xl font-bold">{section.title}</h2><p className="mt-3 text-sm leading-relaxed text-gray-600">{section.body}</p><div className="mt-5 flex items-center justify-between"><span className="text-xs font-semibold text-gray-500">Example</span><Button size="xs" variant="outline" onClick={()=>void copy()}><Copy className="mr-1 h-3.5 w-3.5"/>{copied?"Copied":"Copy"}</Button></div><pre className="mt-2 overflow-x-auto rounded-lg bg-slate-950 p-4 text-xs text-emerald-200">{section.example}</pre><div className="mt-5 rounded-lg bg-amber-50 p-4 text-sm text-amber-900">The current API is read-only and returns records saved in IAPFSAI. It is not a GSTN, IRP, E-Way Bill, payment or return-filing gateway. Do not send real credentials to unapproved third-party systems.</div></article></div></DeveloperLayout>
}
