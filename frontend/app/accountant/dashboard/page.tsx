"use client"

import { useEffect,useState } from "react"
import Link from "next/link"
import { AccountantLayout } from "@/components/layout/accountant/layout"
import { PageHeader } from "@/components/business/page-header"
import { Button } from "@/components/ui/button"
import { Alert } from "@/components/feedback/alert"
import { apiRequest } from "@/lib/api"
import { useWorkspaceStore } from "@/lib/workspace-store"
import { Users,FileText,Clock,Plus,ArrowRight } from "lucide-react"

type Metrics={activeClients:number;pendingInvitations:number;revokedClients:number;accessibleInvoices:number}
type Client={id:string;client_name:string;client_gstin:string;client_email:string;status:string;client_organization_id:string|null}
export default function AccountantDashboardPage(){
 const organizationId=useWorkspaceStore((state)=>state.activeWorkspace?.membership.organizationId)
 const [metrics,setMetrics]=useState<Metrics|null>(null),[clients,setClients]=useState<Client[]>([]),[error,setError]=useState("")
 useEffect(()=>{if(!organizationId)return;let active=true;apiRequest<{success:true;metrics:Metrics;recentClients:Client[]}>(`/api/accountant/overview?organizationId=${encodeURIComponent(organizationId)}`).then((result)=>{if(active){setMetrics(result.metrics);setClients(result.recentClients)}}).catch((err)=>{if(active)setError(err instanceof Error?err.message:"Unable to load accountant overview.")});return()=>{active=false}},[organizationId])
 const cards=[{label:"Active clients",value:metrics?.activeClients,icon:Users},{label:"Pending invitations",value:metrics?.pendingInvitations,icon:Clock},{label:"Accessible invoices",value:metrics?.accessibleInvoices,icon:FileText}]
 return <AccountantLayout breadcrumbs={[{label:"Dashboard"}]}><PageHeader title="Accountant workspace" subtitle="Client access and invoice data backed by accepted delegations." actions={<Link href="/accountant/clients/add"><Button size="sm"><Plus className="mr-1 h-4 w-4"/>Invite client</Button></Link>}/>{error&&<Alert variant="error" className="mb-4">{error}</Alert>}<div className="grid gap-4 sm:grid-cols-3">{cards.map(card=><div key={card.label} className="rounded-xl border border-gray-200 bg-white p-5"><card.icon className="h-5 w-5 text-blue-600"/><p className="mt-3 text-sm text-gray-500">{card.label}</p><p className="mt-1 text-2xl font-bold">{metrics?card.value?.toLocaleString():"—"}</p></div>)}</div><section className="mt-5 overflow-hidden rounded-xl border bg-white"><div className="flex items-center justify-between border-b p-4"><h2 className="font-semibold">Recent client records</h2><Link href="/accountant/clients" className="text-sm text-blue-600">Manage clients</Link></div>{clients.length===0?<p className="p-8 text-center text-sm text-gray-500">No clients invited yet.</p>:<div className="divide-y">{clients.map(client=><div key={client.id} className="flex items-center justify-between gap-3 p-4"><div><p className="font-medium">{client.client_name}</p><p className="text-xs text-gray-500">{client.client_gstin} · {client.client_email}</p></div><div className="flex items-center gap-2"><span className="rounded-full bg-slate-100 px-2 py-1 text-xs">{client.status}</span>{client.status==="ACTIVE"&&client.client_organization_id&&<Link href={`/accountant/clients/${client.id}`} className="text-blue-600"><ArrowRight className="h-4 w-4"/></Link>}</div></div>)}</div>}</section></AccountantLayout>
}
