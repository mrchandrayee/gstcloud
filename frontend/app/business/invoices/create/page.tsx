"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { BusinessLayout } from "@/components/layout/business/layout"
import { PageHeader } from "@/components/business/page-header"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"
import { Alert } from "@/components/feedback/alert"
import { apiRequest } from "@/lib/api"
import { useWorkspaceStore } from "@/lib/workspace-store"
import { formatCurrency } from "@/lib/utils"
import { Plus, Trash2, ArrowLeft, CheckCircle2 } from "lucide-react"

type GstinRecord = { id: string; gstin: string; legal_name: string; state_code: string; status: string }
type LineItem = { description: string; hsnSac: string; quantity: number; unit: string; unitPrice: number; discountPercent: number; gstRate: number; cess: number }
type CreatedInvoice = { id: string; invoiceNumber: string; status: string; grandTotal: number }

const states = [
  {value:"01",label:"Jammu and Kashmir"},{value:"02",label:"Himachal Pradesh"},{value:"03",label:"Punjab"},{value:"04",label:"Chandigarh"},{value:"05",label:"Uttarakhand"},{value:"06",label:"Haryana"},{value:"07",label:"Delhi"},{value:"08",label:"Rajasthan"},{value:"09",label:"Uttar Pradesh"},{value:"10",label:"Bihar"},{value:"11",label:"Sikkim"},{value:"12",label:"Arunachal Pradesh"},{value:"13",label:"Nagaland"},{value:"14",label:"Manipur"},{value:"15",label:"Mizoram"},{value:"16",label:"Tripura"},{value:"17",label:"Meghalaya"},{value:"18",label:"Assam"},{value:"19",label:"West Bengal"},{value:"20",label:"Jharkhand"},{value:"21",label:"Odisha"},{value:"22",label:"Chhattisgarh"},{value:"23",label:"Madhya Pradesh"},{value:"24",label:"Gujarat"},{value:"26",label:"Dadra and Nagar Haveli and Daman and Diu"},{value:"27",label:"Maharashtra"},{value:"29",label:"Karnataka"},{value:"30",label:"Goa"},{value:"31",label:"Lakshadweep"},{value:"32",label:"Kerala"},{value:"33",label:"Tamil Nadu"},{value:"34",label:"Puducherry"},{value:"35",label:"Andaman and Nicobar Islands"},{value:"36",label:"Telangana"},{value:"37",label:"Andhra Pradesh"},{value:"38",label:"Ladakh"},
]
const blankItem = (): LineItem => ({description:"",hsnSac:"",quantity:1,unit:"NOS",unitPrice:0,discountPercent:0,gstRate:18,cess:0})

export default function CreateInvoicePage() {
  const router = useRouter()
  const activeWorkspace = useWorkspaceStore((state) => state.activeWorkspace)
  const organizationId = activeWorkspace?.membership.organizationId
  const [gstins,setGstins] = useState<GstinRecord[]>([])
  const [gstinId,setGstinId] = useState("")
  const [invoiceNumber,setInvoiceNumber] = useState("")
  const [invoiceDate,setInvoiceDate] = useState(new Date().toISOString().slice(0,10))
  const documentType = "INV"
  const [placeOfSupply,setPlaceOfSupply] = useState("")
  const [buyerName,setBuyerName] = useState("")
  const [buyerGstin,setBuyerGstin] = useState("")
  const [buyerStateCode,setBuyerStateCode] = useState("")
  const [buyerAddress,setBuyerAddress] = useState("")
  const [notes,setNotes] = useState("")
  const [reverseCharge,setReverseCharge] = useState(false)
  const [items,setItems] = useState<LineItem[]>([blankItem()])
  const [loadingGstins,setLoadingGstins] = useState(true)
  const [submitting,setSubmitting] = useState(false)
  const [error,setError] = useState("")
  const [created,setCreated] = useState<CreatedInvoice | null>(null)
  const [issuing,setIssuing] = useState(false)

  useEffect(() => {
    if (!organizationId) return
    let active = true
    apiRequest<{success:true;gstins:GstinRecord[]}>(`/api/gstins?organizationId=${encodeURIComponent(organizationId)}`)
      .then((result) => {
        if (!active) return
        setGstins(result.gstins)
        if (result.gstins[0]) {
          setGstinId(result.gstins[0].id)
          setPlaceOfSupply((current) => current || result.gstins[0].state_code)
        }
      })
      .catch((err) => { if (active) setError(err instanceof Error ? err.message : "Unable to load GSTINs.") })
      .finally(() => { if (active) setLoadingGstins(false) })
    return () => { active = false }
  }, [organizationId])

  const supplier = gstins.find((gstin) => gstin.id === gstinId)
  const isIntraState = Boolean(supplier && placeOfSupply && supplier.state_code === placeOfSupply)
  const totals = useMemo(() => items.reduce((acc,item) => {
    const taxable = Math.round(item.quantity * item.unitPrice * (1-item.discountPercent/100) * 100) / 100
    const tax = Math.round(taxable * item.gstRate) / 100
    const cgst = isIntraState ? Math.round(tax/2*100)/100 : 0
    const sgst = isIntraState ? Math.round((tax-cgst)*100)/100 : 0
    const igst = isIntraState ? 0 : tax
    return {taxable:acc.taxable+taxable,cgst:acc.cgst+cgst,sgst:acc.sgst+sgst,igst:acc.igst+igst,cess:acc.cess+item.cess,total:acc.total+taxable+tax+item.cess}
  },{taxable:0,cgst:0,sgst:0,igst:0,cess:0,total:0}),[items,isIntraState])

  const updateItem = (index:number, patch:Partial<LineItem>) => setItems((current)=>current.map((item,i)=>i===index?{...item,...patch}:item))

  const saveDraft = async (event:React.FormEvent) => {
    event.preventDefault()
    if (!organizationId || !supplier) { setError("Add and select a GSTIN before creating an invoice."); return }
    setSubmitting(true)
    setError("")
    try {
      const result = await apiRequest<{success:true;invoice:CreatedInvoice}>("/api/invoices",{
        method:"POST",
        body:{
          organizationId,
          gstRegistrationId:gstinId,
          invoiceNumber,
          documentType,
          invoiceDate,
          placeOfSupply,
          buyerGstin:buyerGstin || undefined,
          buyerName,
          buyerAddress:buyerAddress || undefined,
          buyerStateCode:buyerStateCode || placeOfSupply,
          reverseCharge,
          notes:notes || undefined,
          items,
        },
      })
      setCreated(result.invoice)
    } catch(err) {
      setError(err instanceof Error ? err.message : "Unable to save invoice.")
    } finally {
      setSubmitting(false)
    }
  }

  const issueInvoice = async () => {
    if (!created) return
    setIssuing(true)
    setError("")
    try {
      await apiRequest(`/api/invoices/${created.id}/issue`,{method:"POST"})
      setCreated({...created,status:"ISSUED"})
    } catch(err) {
      setError(err instanceof Error ? err.message : "Unable to issue invoice.")
    } finally {
      setIssuing(false)
    }
  }

  return (
    <BusinessLayout breadcrumbs={[{label:"Dashboard",href:"/business/dashboard"},{label:"Invoices",href:"/business/invoices"},{label:"Create invoice"}]}>
      <PageHeader title="Create tax document" subtitle="Save a tenant-scoped invoice draft. Tax is calculated from the rates you enter and must be reviewed before issue." />
      {error && <Alert variant="error" className="mb-5">{error}</Alert>}
      {created ? (
        <div className="mx-auto max-w-2xl rounded-2xl border border-gray-200 bg-white p-8 text-center">
          <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
          <h2 className="mt-4 text-xl font-bold">Invoice {created.status === "ISSUED" ? "issued" : "draft saved"}</h2>
          <p className="mt-2 text-sm text-gray-500">{created.invoiceNumber} · {formatCurrency(created.grandTotal)}</p>
          <p className="mt-3 rounded-lg bg-amber-50 p-3 text-left text-sm text-amber-800">This is an application invoice record. No IRN, signed QR code, GSTN submission or E-Way Bill has been generated.</p>
          {created.status === "DRAFT" && <Button className="mt-5" onClick={issueInvoice} loading={issuing}>Issue invoice record</Button>}
          <div className="mt-5 flex justify-center gap-3"><Button variant="outline" onClick={()=>router.push("/business/invoices")}>View invoices</Button><Button variant="ghost" onClick={()=>router.push("/business/invoices/create")}>Create another</Button></div>
        </div>
      ) : (
        <form onSubmit={saveDraft} className="space-y-5">
          <section className="rounded-xl border border-gray-200 bg-white p-5">
            <h2 className="mb-4 font-semibold">Invoice details</h2>
            {loadingGstins ? <p className="text-sm text-gray-500">Loading organization GSTINs…</p> : gstins.length===0 ? <Alert variant="warning">No GSTIN is registered in this workspace yet. <Link href="/business/gstins/add" className="font-semibold underline">Add a GSTIN</Link> before creating an invoice.</Alert> : null}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <Select label="Supplier GSTIN" required value={gstinId} onChange={(event)=>setGstinId(event.target.value)} options={[{value:"",label:"Select GSTIN"},...gstins.map((g)=>({value:g.id,label:`${g.gstin} — ${g.legal_name}`}))]} />
              <Select label="Document type" value={documentType} onChange={(event)=>setDocumentType(event.target.value)} options={[{value:"INV",label:"Tax invoice"},{value:"CRN",label:"Credit note"},{value:"DBN",label:"Debit note"},{value:"BIL",label:"Bill of supply"}]} />
              <Input label="Document number" required maxLength={40} value={invoiceNumber} onChange={(event)=>setInvoiceNumber(event.target.value)} placeholder="INV-2026-0001" />
              <Input label="Document date" type="date" required value={invoiceDate} onChange={(event)=>setInvoiceDate(event.target.value)} />
              <Select label="Place of supply" required value={placeOfSupply} onChange={(event)=>setPlaceOfSupply(event.target.value)} options={[{value:"",label:"Select state"},...states]} />
              <Input label="Supplier state code" value={supplier?.state_code || ""} disabled />
            </div>
          </section>
          <section className="rounded-xl border border-gray-200 bg-white p-5">
            <h2 className="mb-4 font-semibold">Buyer details</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Buyer / recipient name" required value={buyerName} onChange={(event)=>setBuyerName(event.target.value)} />
              <Input label="Buyer GSTIN (optional)" value={buyerGstin} maxLength={15} onChange={(event)=>setBuyerGstin(event.target.value.toUpperCase())} />
              <Select label="Buyer state code" value={buyerStateCode} onChange={(event)=>setBuyerStateCode(event.target.value)} options={[{value:"",label:"Same as place of supply"},...states]} />
              <Input label="Buyer address" value={buyerAddress} onChange={(event)=>setBuyerAddress(event.target.value)} />
               <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={reverseCharge} onChange={(event)=>setReverseCharge(event.target.checked)}/>Reverse charge applicable</label>
            </div>
          </section>
          <section className="rounded-xl border border-gray-200 bg-white p-5">
            <div className="mb-4 flex items-center justify-between"><h2 className="font-semibold">Goods / services and tax</h2><Button type="button" size="sm" variant="outline" onClick={()=>setItems((current)=>[...current,blankItem()])}><Plus className="mr-1 h-4 w-4" />Add line</Button></div>
            <div className="space-y-4">
              {items.map((item,index)=>(
                <div key={index} className="rounded-lg border border-gray-100 p-4">
                  <div className="mb-3 flex items-center justify-between"><p className="text-sm font-semibold">Line {index+1}</p><Button type="button" size="xs" variant="ghost" disabled={items.length===1} onClick={()=>setItems((current)=>current.filter((_,i)=>i!==index))}><Trash2 className="h-4 w-4 text-red-500" />Remove</Button></div>
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="sm:col-span-2"><Input label="Description" required value={item.description} onChange={(event)=>updateItem(index,{description:event.target.value})} /></div>
                    <Input label="HSN / SAC (4, 6 or 8 digits)" required maxLength={8} value={item.hsnSac} onChange={(event)=>updateItem(index,{hsnSac:event.target.value})} />
                    <Input label="Unit" value={item.unit} onChange={(event)=>updateItem(index,{unit:event.target.value.toUpperCase()})} />
                    <Input label="Quantity" type="number" min="0.001" step="0.001" required value={String(item.quantity)} onChange={(event)=>updateItem(index,{quantity:Number(event.target.value)})} />
                    <Input label="Unit price (₹)" type="number" min="0" step="0.01" required value={String(item.unitPrice)} onChange={(event)=>updateItem(index,{unitPrice:Number(event.target.value)})} />
                    <Input label="Discount (%)" type="number" min="0" max="100" step="0.01" value={String(item.discountPercent)} onChange={(event)=>updateItem(index,{discountPercent:Number(event.target.value)})} />
                    <Select label="GST rate" value={String(item.gstRate)} onChange={(event)=>updateItem(index,{gstRate:Number(event.target.value)})} options={[0,0.1,0.25,1.5,3,5,6,12,18,28].map((rate)=>({value:String(rate),label:`${rate}%`}))} />
                    <Input label="Cess amount (₹)" type="number" min="0" step="0.01" value={String(item.cess)} onChange={(event)=>updateItem(index,{cess:Number(event.target.value)})} />
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-5 ml-auto max-w-sm space-y-2 border-t border-gray-100 pt-4 text-sm">
              <div className="flex justify-between"><span className="text-gray-500">Taxable value</span><strong>{formatCurrency(totals.taxable)}</strong></div>
              <div className="flex justify-between"><span className="text-gray-500">CGST</span><strong>{formatCurrency(totals.cgst)}</strong></div>
              <div className="flex justify-between"><span className="text-gray-500">SGST</span><strong>{formatCurrency(totals.sgst)}</strong></div>
              <div className="flex justify-between"><span className="text-gray-500">IGST</span><strong>{formatCurrency(totals.igst)}</strong></div>
              <div className="flex justify-between"><span className="text-gray-500">Cess</span><strong>{formatCurrency(totals.cess)}</strong></div>
              <div className="flex justify-between border-t pt-2 text-base"><span className="font-semibold">Grand total</span><strong>{formatCurrency(totals.total)}</strong></div>
            </div>
            <p className="mt-4 text-xs text-amber-700">The application calculates arithmetic using the entered tax rate and place of supply. It does not validate HSN/SAC classification, statutory rate applicability, exemptions, reverse-charge treatment, valuation rules or place-of-supply law.</p>
          </section>
          <section className="rounded-xl border border-gray-200 bg-white p-5">
            <h2 className="mb-3 font-semibold">Additional notes</h2>
            <textarea className="w-full rounded-lg border border-gray-300 p-3 text-sm" rows={3} value={notes} onChange={(event)=>setNotes(event.target.value)} placeholder="Optional internal notes" />
          </section>
          <div className="flex flex-wrap items-center justify-between gap-3"><Link href="/business/invoices" className="inline-flex items-center gap-2 text-sm text-gray-600"><ArrowLeft className="h-4 w-4" />Back to invoices</Link><Button type="submit" loading={submitting} disabled={loadingGstins || !gstinId || gstins.length===0}>Save invoice draft</Button></div>
        </form>
      )}
    </BusinessLayout>
  )
}
