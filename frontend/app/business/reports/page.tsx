"use client"

import { useEffect,useState } from "react"
import { BusinessLayout } from "@/components/layout/business/layout"
import { PageHeader } from "@/components/business/page-header"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Alert } from "@/components/feedback/alert"
import { apiRequest } from "@/lib/api"
import { useWorkspaceStore } from "@/lib/workspace-store"
import { formatCurrency } from "@/lib/utils"
import { Download,RefreshCw } from "lucide-react"

type Summary={invoice_count:number;taxable_value:number;cgst:number;sgst:number;igst:number;cess:number;grand_total:number}
type Month={month:string;invoice_count:number;taxable_value:number;grand_total:number}
export default function BusinessReportsPage(){
 const organizationId=useWorkspaceStore((state)=>state.activeWorkspace?.membership.organizationId)
 const today=new Date().toISOString().slice(0,10)
 const [from,setFrom]=useState(new Date(new Date().getFullYear(),0,1).toISOString().slice(0,10))
 const [to,setTo]=useState(today)
 const [summary,setSummary]=useState<Summary|null>(null),[monthly,setMonthly]=useState<Month[]>([])
 const [loading,setLoading]=useState(false),[error,setError]=useState("")
 const load=async()=>{
  if(!organizationId)return
  setLoading(true);setError("")
  try{const params=new URLSearchParams({organizationId,from,to});const result=await apiRequest<{success:true;summary:Summary;monthly:Month[]}>(`/api/business/reports/summary?${params}`);setSummary(result.summary);setMonthly(result.monthly)}
  catch(err){setError(err instanceof Error?err.message:"Unable to load reports.")}
  finally{setLoading(false)}
 }
 useEffect(()=>{void load()},[organizationId])
 const download=()=>{
  const rows=[["Month","Invoice count","Taxable value","Invoice total"],...monthly.map(row=>[row.month,String(row.invoice_count),String(row.taxable_value),String(row.grand_total)])]
  const csv=rows.map(row=>row.map(value=>`"${value.replace(/"/g,'""')}"`).join(",")).join("\n")
  const url=URL.createObjectURL(new Blob([csv],{type:"text/csv"}));const anchor=document.createElement("a");anchor.href=url;anchor.download="iapfsai-invoice-report.csv";anchor.click();URL.revokeObjectURL(url)
 }
 return <BusinessLayout breadcrumbs={[{label:"Dashboard",href:"/business/dashboard"},{label:"Reports"}]}><PageHeader title="Invoice reports" subtitle="Aggregated from issued invoice records. Drafts and cancelled records are excluded."/><div className="mb-5 grid gap-3 rounded-xl border bg-white p-4 sm:grid-cols-[1fr_1fr_auto_auto]"><Input label="From" type="date" value={from} onChange={(e)=>setFrom(e.target.value)}/><Input label="To" type="date" value={to} onChange={(e)=>setTo(e.target.value)}/><Button className="self-end" onClick={()=>void load()} loading={loading}><RefreshCw className="mr-2 h-4 w-4"/>Apply</Button><Button className="self-end" variant="outline" onClick={download} disabled={monthly.length===0}><Download className="mr-2 h-4 w-4"/>CSV</Button></div>{error&&<Alert variant="error" className="mb-4">{error}</Alert>}<div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{[["Issued invoices",summary?.invoice_count],["Taxable value",summary?formatCurrency(summary.taxable_value):"—"],["Output tax",summary?formatCurrency(summary.cgst+summary.sgst+summary.igst):"—"],["Invoice value",summary?formatCurrency(summary.grand_total):"—"]].map(([label,value])=><div key={String(label)} className="rounded-xl border bg-white p-4"><p className="text-xs text-gray-500">{label}</p><p className="mt-1 text-xl font-bold">{value??"—"}</p></div>)}</div><section className="mt-5 overflow-hidden rounded-xl border bg-white"><div className="border-b p-4 font-semibold">Monthly summary</div>{loading?<p className="p-8 text-sm text-gray-500">Loading report…</p>:monthly.length===0?<p className="p-8 text-center text-sm text-gray-500">No issued invoices found for this date range.</p>:<div className="overflow-x-auto"><table className="w-full text-sm"><thead className="bg-gray-50 text-left text-xs uppercase text-gray-500"><tr>{["Month","Invoices","Taxable value","Invoice total"].map(x=><th key={x} className="px-4 py-3">{x}</th>)}</tr></thead><tbody className="divide-y">{monthly.map(row=><tr key={row.month}><td className="px-4 py-3">{row.month}</td><td className="px-4 py-3">{row.invoice_count}</td><td className="px-4 py-3">{formatCurrency(row.taxable_value)}</td><td className="px-4 py-3 font-semibold">{formatCurrency(row.grand_total)}</td></tr>)}</tbody></table></div>}</section><p className="mt-3 text-xs text-gray-500">These reports aggregate records saved in IAPFSAI. They are not statutory turnover certificates, tax computations or filed GST returns.</p></BusinessLayout>
}
