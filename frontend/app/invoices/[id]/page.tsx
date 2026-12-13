import { redirect } from "next/navigation"
export default async function LegacyInvoiceRedirect({params}:{params:Promise<{id:string}>}){const {id}=await params;redirect(`/business/invoices/${id}`)}