import { redirect } from "next/navigation"

export default function LegacyRouteRedirect(){
  redirect("/auth/forgot-password")
}
