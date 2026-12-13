"use client"

import { useEffect, useState } from "react"
import { AdminLayout } from "@/components/layout/admin/layout"
import { PageHeader } from "@/components/business/page-header"
import { Alert } from "@/components/feedback/alert"
import { apiRequest } from "@/lib/api"
import { Building2, FileText, KeyRound, Users } from "lucide-react"

type Metrics={activeTenants:number;activeUsers:number;invoices:number;apiRequests:number;pendingEmailVerification:number}
export default function AdminDashboardPage(){
 const [metrics,setMetrics]=useState<Metrics|null>(null)
 const [error,setError]=useState("")
 useEffect(()=>{let active=true;apiRequest<{success:true;metrics:Metrics}>("/api/admin/overview").then((result)=>{if(active)setMetrics(result.metrics)}).catch((err)=>{if(active)setError(err instanceof Error?err.message:"Unable to load platform metrics.")});return()=>{active=false}},[])
 const cards=[{label:"Active tenants",value:metrics?.activeTenants,icon:Building2},{label:"Active users",value:metrics?.activeUsers,icon:Users},{label:"Invoices",value:metrics?.invoices,icon:FileText},{label:"API requests",value:metrics?.apiRequests,icon:KeyRound}]
 return <AdminLayout breadcrumbs={[{label:"Dashboard"}]}><PageHeader title="Platform administration" subtitle="Live operational counts from the platform database."/>{error&&<Alert variant="error">{error}</Alert>}<div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{cards.map((card)=> <div key={card.label} className="rounded-xl border border-gray-200 bg-white p-5"><card.icon className="h-5 w-5 text-blue-600"/><p className="mt-3 text-sm text-gray-500">{card.label}</p><p className="mt-1 text-2xl font-bold">{metrics?card.value?.toLocaleString():"—"}</p></div>)}</div><div className="mt-5"><Alert variant="info">Pending email verification: {metrics?.pendingEmailVerification??"—"}. This workspace is only available to the first super administrator and explicitly assigned platform staff.</Alert></div></AdminLayout>
}
