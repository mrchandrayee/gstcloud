"use client"

import { useEffect,useState } from "react"
import { DeveloperLayout } from "@/components/layout/developer/layout"
import { PageHeader } from "@/components/business/page-header"
import { Alert } from "@/components/feedback/alert"
import { apiRequest } from "@/lib/api"
import { useWorkspaceStore } from "@/lib/workspace-store"
import { Activity,KeyRound,AlertTriangle } from "lucide-react"

type Summary={total_requests:number;failed_requests:number;active_keys:number}
type Daily={day:string;requests:number;errors:number}
export default function DeveloperAnalyticsPage(){
 const organizationId=useWorkspaceStore((state)=>state.activeWorkspace?.membership.organizationId)
 const [summary,setSummary]=useState<Summary|null>(null),[daily,setDaily]=useState<Daily[]>([]),[error,setError]=useState("")
 useEffect(()=>{if(!organizationId)return;let active=true;apiRequest<{success:true;summary:Summary;daily:Daily[]}>(`/api/developer/analytics?organizationId=${encodeURIComponent(organizationId)}`).then((result)=>{if(active){setSummary(result.summary);setDaily(result.daily)}}).catch((err)=>{if(active)setError(err instanceof Error?err.message:"Unable to load API analytics.")});return()=>{active=false}},[organizationId])
 const cards=[{label:"Recorded requests",value:summary?.total_requests,icon:Activity},{label:"Recorded errors",value:summary?.failed_requests,icon:AlertTriangle},{label:"Keys used",value:summary?.active_keys,icon:KeyRound}]
 return <DeveloperLayout breadcrumbs={[{label:"Dashboard",href:"/developer/dashboard"},{label:"API Analytics"}]}><PageHeader title="API analytics" subtitle="Usage metrics calculated from persisted API request logs."/>{error&&<Alert variant="error">{error}</Alert>}<div className="mt-5 grid gap-4 sm:grid-cols-3">{cards.map(card=><div key={card.label} className="rounded-xl border border-gray-200 bg-white p-5"><card.icon className="h-5 w-5 text-blue-600"/><p className="mt-3 text-sm text-gray-500">{card.label}</p><p className="mt-1 text-2xl font-bold">{summary?card.value?.toLocaleString():"—"}</p></div>)}</div><section className="mt-5 overflow-hidden rounded-xl border border-gray-200 bg-white"><div className="border-b p-4"><h2 className="font-semibold">Daily API requests · last 30 days</h2></div>{daily.length===0?<p className="p-8 text-center text-sm text-gray-500">No requests have been logged yet. Use an active key with GET /v1/gstins or GET /v1/invoices.</p>:<table className="w-full text-sm"><thead className="bg-gray-50 text-left text-xs uppercase text-gray-500"><tr><th className="px-4 py-3">Date</th><th className="px-4 py-3">Requests</th><th className="px-4 py-3">Errors</th></tr></thead><tbody className="divide-y">{daily.map(row=><tr key={row.day}><td className="px-4 py-3">{row.day}</td><td className="px-4 py-3">{row.requests}</td><td className="px-4 py-3">{row.errors}</td></tr>)}</tbody></table>}</section><p className="mt-3 text-xs text-gray-500">Metrics include only calls recorded by the implemented v1 read endpoints. They are not total platform traffic or uptime statistics.</p></DeveloperLayout>
}
