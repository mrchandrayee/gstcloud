"use client"

import { useCallback,useEffect,useState } from "react"
import { useParams,useRouter } from "next/navigation"
import { BusinessLayout } from "@/components/layout/business/layout"
import { PageHeader } from "@/components/business/page-header"
import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Alert } from "@/components/feedback/alert"
import { apiRequest } from "@/lib/api"
import { useWorkspaceStore } from "@/lib/workspace-store"
import { Plus,Trash2,Save,ArrowLeft } from "lucide-react"

const states=[{value:"01",label:"Jammu and Kashmir"},{value:"02",label:"Himachal Pradesh"},{value:"03",label:"Punjab"},{value:"04",label:"Chandigarh"},{value:"05",label:"Uttarakhand"},{value:"06",label:"Haryana"},{value:"07",label:"Delhi"},{value:"08",label:"Rajasthan"},{value:"09",label:"Uttar Pradesh"},{value:"10",label:"Bihar"},{value:"11",label:"Sikkim"},{value:"12",label:"Arunachal Pradesh"},{value:"13",label:"Nagaland"},{value:"14",label:"Manipur"},{value:"15",label:"Mizoram"},{value:"16",label:"Tripura"},{value:"17",label:"Meghalaya"},{value:"18",label:"Assam"},{value:"19",label:"West Bengal"},{value:"20",label:"Jharkhand"},{value:"21",label:"Odisha"},{value:"22",label:"Chhattisgarh"},{value:"23",label:"Madhya Pradesh"},{value:"24",label:"Gujarat"},{value:"26",label:"Dadra and Nagar Haveli and Daman and Diu"},{value:"27",label:"Maharashtra"},{value:"29",label:"Karnataka"},{value:"30",label:"Goa"},{value:"31",label:"Lakshadweep"},{value:"32",label:"Kerala"},{value:"33",label:"Tamil Nadu"},{value:"34",label:"Puducherry"},{value:"35",label:"Andaman and Nicobar Islands"},{value:"36",label:"Telangana"},{value:"37",label:"Andhra Pradesh"},{value:"38",label:"Ladakh"}]
const rates=[0,0.1,0.25,1.5,3,5,6,12,18,28].map(rate=>({value:String(rate),label:`${rate}%`}))
type Item={description:string;hsnSac:string;quantity:string;unit:string;unitPrice:string;discountPercent:string;gstRate:string;cess:string}
type Invoice={id:string;organization_id:string;gst_registration_id:string;invoice_number:string;invoice_date:string;place_of_supply:string;buyer_gstin:string|null;buyer_name:string;buyer_address:string|null;buyer_state_code:string|null;reverse_charge:number;notes:string|null;status:string;items:Array<{description:string;hsn_sac:string;quantity:number;unit:string;unit_price:number;discount_percent:number;gst_rate:number;cess:number}>}
const blankItem=():Item=>({description:"",hsnSac:"",quantity:"1",unit:"NOS",unitPrice:"0",discountPercent:"0",gstRate:"18",cess:"0"})
export default function EditInvoicePage(){
 const params=useParams<{id:string}>(),router=useRouter()
 const organizationId=useWorkspaceStore((state)=>state.activeWorkspace?.membership.organizationId)
 const [invoice,setInvoice]=useState<Invoice|null>(null)
 const [form,setForm]=useState({invoiceNumber:"",invoiceDate:"",placeOfSupply:"29",buyerGstin:"",buyerName:"",buyerAddress:"",buyerStateCode:"29",notes:"",reverseCharge:false})
 const [items,setItems]=useState<Item[]>([blankItem()])
 const [loading,setLoading]=useState(true),[saving,setSaving]=useState(false),[error,setError]=useState("")
 const load=useCallback(async()=>{
  if(!params.id)return
  setLoading(true);setError("")
  try{
   const result=await apiRequest<{success:true;invoice:Invoice}>(`/api/invoices/${params.id}`)
   const row=result.invoice
   if(row.status!=="DRAFT")throw new Error("Only draft invoices can be edited.")
   setInvoice(row)
   setForm({invoiceNumber:row.invoice_number,invoiceDate:row.invoice_date,placeOfSupply:row.place_of_supply,buyerGstin:row.buyer_gstin||"",buyerName:row.buyer_name,buyerAddress:row.buyer_address||"",buyerStateCode:row.buyer_state_code||row.place_of_supply,notes:row.notes||"",reverseCharge:Boolean(row.reverse_charge)})
   setItems(row.items.map(item=>({description:item.description,hsnSac:item.hsn_sac,quantity:String(item.quantity),unit:item.unit,unitPrice:String(item.unit_price),discountPercent:String(item.discount_percent),gstRate:String(item.gst_rate),cess:String(item.cess)})))
  }catch(err){setError(err instanceof Error?err.message:"Unable to load invoice draft.")}
  finally{setLoading(false)}
 },[params.id])
 useEffect(()=>{void load()},[load])
 const updateItem=(index:number,field:keyof Item,value:string)=>setItems(current=>current.map((item,i)=>i===index?{...item,[field]:value}:item))
 const save=async(event:React.FormEvent)=>{
  event.preventDefault();if(!invoice||!organizationId)return
  setSaving(true);setError("")
  try{
   await apiRequest(`/api/invoices/${invoice.id}`,{method:"PUT",body:{organizationId,gstRegistrationId:invoice.gst_registration_id,invoiceNumber:form.invoiceNumber,documentType:"INV",invoiceDate:form.invoiceDate,placeOfSupply:form.placeOfSupply,buyerGstin:form.buyerGstin||undefined,buyerName:form.buyerName,buyerAddress:form.buyerAddress||undefined,buyerStateCode:form.buyerStateCode,reverseCharge:form.reverseCharge,notes:form.notes||undefined,items:items.map(item=>({description:item.description,hsnSac:item.hsnSac,quantity:Number(item.quantity),unit:item.unit,unitPrice:Number(item.unitPrice),discountPercent:Number(item.discountPercent),gstRate:Number(item.gstRate),cess:Number(item.cess)}))}})
   router.push(`/business/invoices/${invoice.id}`)
  }catch(err){setError(err instanceof Error?err.message:"Unable to save invoice draft.")}
  finally{setSaving(false)}
 }
 const subtotal=items.reduce((sum,item)=>sum+Number(item.quantity||0)*Number(item.unitPrice||0)*(1-Number(item.discountPercent||0)/100),0)
 return <BusinessLayout breadcrumbs={[{label:"Invoices",href:"/business/invoices"},{label:invoice?.invoice_number||"Edit draft"}]}><PageHeader title="Edit draft invoice" subtitle="Changes are saved to the internal invoice record. No IRN is generated." actions={<Button variant="outline" onClick={()=>router.back()}><ArrowLeft className="mr-2 h-4 w-4"/>Back</Button>}/>{error&&<Alert variant="error" className="mb-4">{error}</Alert>}{loading?<p className="p-8 text-sm text-gray-500">Loading invoice…</p>:!invoice?<p className="rounded-xl border bg-white p-8 text-sm text-gray-500">Invoice draft could not be loaded.</p>:<form onSubmit={save} className="space-y-5"><Alert variant="info">Only draft tax invoices can be edited. Issued invoices are locked and require the appropriate statutory correction document.</Alert><section className="rounded-xl border bg-white p-5"><h2 className="mb-4 font-semibold">Invoice details</h2><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"><Input label="Invoice number" required value={form.invoiceNumber} onChange={e=>setForm({...form,invoiceNumber:e.target.value})}/><Input label="Invoice date" type="date" required value={form.invoiceDate} onChange={e=>setForm({...form,invoiceDate:e.target.value})}/><Select label="Place of supply" value={form.placeOfSupply} onChange={e=>setForm({...form,placeOfSupply:e.target.value})} options={states}/><Input label="Buyer name" required value={form.buyerName} onChange={e=>setForm({...form,buyerName:e.target.value})}/><Input label="Buyer GSTIN (optional)" value={form.buyerGstin} onChange={e=>setForm({...form,buyerGstin:e.target.value.toUpperCase()})}/><Select label="Buyer state code" value={form.buyerStateCode} onChange={e=>setForm({...form,buyerStateCode:e.target.value})} options={states}/><Input label="Buyer address" value={form.buyerAddress} onChange={e=>setForm({...form,buyerAddress:e.target.value})}/><Input label="Notes" value={form.notes} onChange={e=>setForm({...form,notes:e.target.value})}/><label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.reverseCharge} onChange={e=>setForm({...form,reverseCharge:e.target.checked})}/>Reverse charge applicable</label></div></section><section className="rounded-xl border bg-white p-5"><div className="mb-4 flex items-center justify-between"><h2 className="font-semibold">Invoice line items</h2><Button type="button" size="sm" variant="outline" onClick={()=>setItems(current=>[...current,blankItem()])}><Plus className="mr-1 h-4 w-4"/>Add item</Button></div><div className="space-y-4">{items.map((item,index)=><div key={index} className="rounded-lg border p-4"><div className="mb-3 flex items-center justify-between"><p className="text-sm font-semibold">Item {index+1}</p><Button type="button" size="xs" variant="ghost" disabled={items.length===1} onClick={()=>setItems(current=>current.filter((_,i)=>i!==index))}><Trash2 className="h-4 w-4 text-red-500"/></Button></div><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4"><Input label="Description" required value={item.description} onChange={e=>updateItem(index,"description",e.target.value)}/><Input label="HSN / SAC" required maxLength={8} value={item.hsnSac} onChange={e=>updateItem(index,"hsnSac",e.target.value)}/><Input label="Quantity" type="number" min="0.001" step="0.001" required value={item.quantity} onChange={e=>updateItem(index,"quantity",e.target.value)}/><Input label="Unit" required value={item.unit} onChange={e=>updateItem(index,"unit",e.target.value)}/><Input label="Unit price (₹)" type="number" min="0" step="0.01" required value={item.unitPrice} onChange={e=>updateItem(index,"unitPrice",e.target.value)}/><Input label="Discount %" type="number" min="0" max="100" step="0.01" value={item.discountPercent} onChange={e=>updateItem(index,"discountPercent",e.target.value)}/><Select label="GST rate" value={item.gstRate} onChange={e=>updateItem(index,"gstRate",e.target.value)} options={rates}/><Input label="Cess amount (₹)" type="number" min="0" step="0.01" value={item.cess} onChange={e=>updateItem(index,"cess",e.target.value)}/></div></div>)}</div><div className="mt-4 flex justify-end text-sm"><span className="text-gray-500">Taxable subtotal: </span><span className="ml-2 font-semibold">₹{subtotal.toLocaleString("en-IN",{minimumFractionDigits:2,maximumFractionDigits:2})}</span></div></section><div className="flex justify-end"><Button type="submit" loading={saving}><Save className="mr-2 h-4 w-4"/>Save invoice draft</Button></div></form>}</BusinessLayout>
}
