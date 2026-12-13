"use client"

import { useEffect,useState } from "react"
import Link from "next/link"
import { DeveloperLayout } from "@/components/layout/developer/layout"
import { PageHeader } from "@/components/business/page-header"
import { Button } from "@/components/ui/button"
import { Alert } from "@/components/feedback/alert"
import { apiRequest } from "@/lib/api"
import { useWorkspaceStore } from "@/lib/workspace-store"
import { KeyRound,Activity,Terminal,ScrollText,ArrowRight } from "lucide-react"

type Summary={total_requests:number;failed_requests:number;active_keys:number}
export default function DeveloperDashboardPage(){
 const organizationId=useWorkspaceStore((state)=>state.activeWorkspace?.membership.organizationId)
 const [summary,setSummary]=useState<Summary|null>(null),[error,setError]=useState("")
 useEffect(()=>{if(!organizationId)return;let active=true;apiRequest<{success:true;summary:Summary}>(`/api/developer/analytics?organizationId=${encodeURIComponent(organizationId)}`).then((result)=>{if(active)setSummary(result.summary)}).catch((err)=>{if(active)setError(err instanceof Error?err.message:"Unable to load developer metrics.")});return()=>{active=false}},[organizationId])
 const cards=[{label:"Active keys",value:summary?.active_keys,icon:KeyRound},{label:"Recorded requests",value:summary?.total_requests,icon:Activity},{label:"Recorded errors",value:summary?.failed_requests,icon:ScrollText}]
 return <DeveloperLayout breadcrumbs={[{label:"Dashboard"}]}><PageHeader title="Developer workspace" subtitle="Manage API access and inspect real requests made to the implemented v1 endpoints." actions={<Link href="/developer/credentials"><Button size="sm">Manage API keys</Button></Link>}/>{error&&<Alert variant="error">{error}</Alert>}<div className="mt-5 grid gap-4 sm:grid-cols-3">{cards.map(card=><div key={card.label} className="rounded-xl border bg-white p-5"><card.icon className="h-5 w-5 text-blue-600"/><p className="mt-3 text-sm text-gray-500">{card.label}</p><p className="mt-1 text-2xl font-bold">{summary?card.value?.toLocaleString():"—"}</p></div>)}</div><section className="mt-5 grid gap-3 sm:grid-cols-2"><Link href="/developer/credentials" className="flex items-center justify-between rounded-xl border bg-white p-4"><span><KeyRound className="mb-2 h-5 w-5 text-blue-600"/><span className="block font-semibold">API credentials</span><span className="text-xs text-gray-500">Create and revoke scoped keys</span></span><ArrowRight className="h-4 w-4"/></Link><Link href="/developer/playground" className="flex items-center justify-between rounded-xl border bg-white p-4"><span><Terminal className="mb-2 h-5 w-5 text-blue-600"/><span className="block font-semibold">API playground</span><span className="text-xs text-gray-500">Make a real authenticated request</span></span><ArrowRight className="h-4 w-4"/></Link></section><Alert variant="info" className="mt-5">Implemented endpoints are read-only: GET /v1/gstins and GET /v1/invoices. Sandbox data separation, write scopes, webhooks and external GSTN APIs are not available in this release.</Alert></DeveloperLayout>
}
