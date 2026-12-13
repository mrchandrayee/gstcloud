import { redirect } from "next/navigation"

export default function LegacyRouteRedirect(){
  redirect("/auth/verify-email")
}
