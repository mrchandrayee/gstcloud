"use client"

import { useCallback, useEffect, useState } from "react"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import { BusinessLayout } from "@/components/layout/business/layout"
import { PageHeader } from "@/components/business/page-header"
import { Button } from "@/components/ui/button"
import { Alert } from "@/components/feedback/alert"
import { apiRequest } from "@/lib/api"
import { formatCurrency } from "@/lib/utils"
import { ArrowLeft, FileText, RefreshCw, Trash2, Pencil } from "lucide-react"

type InvoiceItem={id:string;line_number:number;description:string;hsn_sac:string;quantity:number;unit:string;unit_price:number;discount_percent:number;taxable_value:number;gst_rate:number;cgst:number;sgst:number;igst:number;cess:number;line_total:number}
type Invoice={id:string;invoice_number:string;document_type:string;invoice_date:string;place_of_supply:string;buyer_gstin:string|null;buyer_name:string;buyer_address:string|null;buyer_state_code:string|null;status:string;taxable_value:number;cgst:number;sgst:number;igst:number;cess:number;grand_total:number;notes:string|null;items:InvoiceItem[]}

export default function InvoiceDetailPage(){
  const params=useParams<{id:string}>()
  const router=useRouter()
  const id=params.id
  const [invoice,setInvoice]=useState<Invoice|null>(null)
  const [loading,setLoading]=useState(true)
  const [error,setError]=useState("")
  const [actionLoading,setActionLoading]=useState(false)
  const load=useCallback(async()=>{
    setLoading(true);setError("")
    try{const result=await apiRequest<{success:true;invoice:Invoice}>(`/api/invoices/${id}`);setInvoice(result.invoice)}
    catch(err){setError(err instanceof Error?err.message:"Unable to load invoice.")}
    finally{setLoading(false)}
  },[id])
  useEffect(()=>{void load()},[load])
  const issue=async()=>{
    setActionLoading(true);setError("")
    try{await apiRequest(`/api/invoices/${id}/issue`,{method:"POST"});await load()}
    catch(err){setError(err instanceof Error?err.message:"Unable to issue invoice.")}
    finally{setActionLoading(false)}
  }
  const remove=async()=>{
    if(!window.confirm("Delete this draft invoice permanently?"))return
    setActionLoading(true);setError("")
    try{await apiRequest(`/api/invoices/${id}`,{method:"DELETE"});router.push("/business/invoices")}
    catch(err){setError(err instanceof Error?err.message:"Unable to delete invoice.")}
    finally{setActionLoading(false)}
  }
  return(
    <BusinessLayout breadcrumbs={[{label:"Dashboard",href:"/business/dashboard"},{label:"Invoices",href:"/business/invoices"},{label:"Invoice details"}]}>
      <PageHeader title={invoice?.invoice_number||"Invoice details"} subtitle="Persisted invoice record and line-level tax calculation. Issued status is internal only." actions={<Link href="/business/invoices"><Button size="sm" variant="outline"><ArrowLeft className="mr-2 h-4 w-4"/>Back to invoices</Button></Link>}/>
      {error&&<Alert variant="error" className="mb-4">{error}</Alert>}
      {loading?<div className="rounded-xl border bg-white p-10 text-center text-sm text-gray-500">Loading invoice…</div>:!invoice?<div className="rounded-xl border bg-white p-10 text-center"><FileText className="mx-auto h-8 w-8 text-gray-300"/><p className="mt-3 font-semibold">Invoice not found</p></div>:<>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-200 bg-white p-4"><div><span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold">{invoice.status}</span><p className="mt-2 text-sm text-gray-500">{invoice.document_type} · {invoice.invoice_date} · Place of supply {invoice.place_of_supply}</p></div><div className="flex gap-2"><Button size="sm" variant="outline" onClick={()=>void load()}><RefreshCw className="mr-2 h-4 w-4"/>Refresh</Button>{invoice.status==="DRAFT"&&<><Link href={`/business/invoices/${invoice.id}/edit`}><Button size="sm" variant="outline"><Pencil className="mr-2 h-4 w-4"/>Edit draft</Button></Link><Button size="sm" variant="danger" onClick={remove} loading={actionLoading}><Trash2 className="mr-2 h-4 w-4"/>Delete draft</Button><Button size="sm" onClick={issue} loading={actionLoading}>Mark issued locally</Button></>}</div></div>
        <div className="grid gap-4 lg:grid-cols-2">
          <section className="rounded-xl border border-gray-200 bg-white p-5"><h2 className="mb-3 font-semibold">Buyer details</h2><p className="font-medium">{invoice.buyer_name}</p><p className="mt-1 text-sm text-gray-500">{invoice.buyer_gstin||"Unregistered buyer"}</p><p className="text-sm text-gray-500">{invoice.buyer_address||"No address recorded"}</p></section>
          <section className="rounded-xl border border-gray-200 bg-white p-5"><h2 className="mb-3 font-semibold">Tax summary</h2>{[["Taxable value",invoice.taxable_value],["CGST",invoice.cgst],["SGST",invoice.sgst],["IGST",invoice.igst],["Cess",invoice.cess],["Grand total",invoice.grand_total]].map(([label,value])=><div key={String(label)} className="flex justify-between border-b border-gray-100 py-2 text-sm last:border-0"><span className="text-gray-500">{label}</span><strong>{formatCurrency(Number(value))}</strong></div>)}</section>
        </div>
        <section className="mt-4 overflow-hidden rounded-xl border border-gray-200 bg-white"><div className="border-b p-4 font-semibold">Invoice items</div><div className="overflow-x-auto"><table className="w-full text-sm"><thead className="bg-gray-50 text-left text-xs uppercase text-gray-500"><tr>{["Description","HSN/SAC","Qty","Rate","Taxable","GST","CGST","SGST","IGST","Total"].map((h)=><th key={h} className="px-3 py-3">{h}</th>)}</tr></thead><tbody className="divide-y">{invoice.items.map((item)=><tr key={item.id}><td className="px-3 py-3">{item.description}</td><td className="px-3 py-3">{item.hsn_sac}</td><td className="px-3 py-3">{item.quantity} {item.unit}</td><td className="px-3 py-3">{formatCurrency(item.unit_price)}</td><td className="px-3 py-3">{formatCurrency(item.taxable_value)}</td><td className="px-3 py-3">{item.gst_rate}%</td><td className="px-3 py-3">{formatCurrency(item.cgst)}</td><td className="px-3 py-3">{formatCurrency(item.sgst)}</td><td className="px-3 py-3">{formatCurrency(item.igst)}</td><td className="px-3 py-3 font-semibold">{formatCurrency(item.line_total)}</td></tr>)}</tbody></table></div></section>
        <Alert variant="warning" className="mt-4">No IRN or signed QR code is present. The e-invoice gateway is not connected. Issuing this record in IAPFSAI does not submit it to GSTN.</Alert>
        {invoice.notes&&<section className="mt-4 rounded-xl border bg-white p-5"><h2 className="font-semibold">Notes</h2><p className="mt-2 whitespace-pre-wrap text-sm text-gray-600">{invoice.notes}</p></section>}
      </>}
    </BusinessLayout>
  )
}
