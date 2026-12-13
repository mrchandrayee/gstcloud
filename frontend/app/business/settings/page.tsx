"use client"
import Link from "next/link"
import { BusinessLayout } from "@/components/layout/business/layout"
import { PageHeader } from "@/components/business/page-header"
import { Building2,Users,ArrowRight } from "lucide-react"
export default function BusinessSettingsPage(){
 const items=[{title:"Company profile",description:"Update the legal and organization details used by your GST workspace.",href:"/business/settings/company",icon:Building2},{title:"Team access",description:"Invite users, assign roles and revoke organization memberships.",href:"/business/settings/team",icon:Users}]
 return <BusinessLayout breadcrumbs={[{label:"Dashboard",href:"/business/dashboard"},{label:"Settings"}]}><PageHeader title="Organization settings" subtitle="Manage organization details and authorized workspace members."/><div className="grid gap-4 md:grid-cols-2">{items.map(item=><Link key={item.href} href={item.href} className="flex items-center justify-between rounded-xl border border-gray-200 bg-white p-5 hover:border-blue-300"><div className="flex items-start gap-3"><item.icon className="mt-0.5 h-5 w-5 text-blue-600"/><div><p className="font-semibold">{item.title}</p><p className="mt-1 text-sm text-gray-500">{item.description}</p></div></div><ArrowRight className="h-4 w-4 text-gray-400"/></Link>)}</div></BusinessLayout>
}
