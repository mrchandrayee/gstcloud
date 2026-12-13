import { redirect } from "next/navigation"
export default async function LegacyGstinRedirect({params}:{params:Promise<{id:string}>}){const {id}=await params;redirect(`/business/gstins/${id}`)}