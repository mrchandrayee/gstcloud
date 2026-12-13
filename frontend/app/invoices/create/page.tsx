import { redirect } from "next/navigation"

export default function LegacyRouteRedirect(){
  redirect("/business/invoices/create")
}
