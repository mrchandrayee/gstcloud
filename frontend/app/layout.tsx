import type { Metadata } from "next"
import { Manrope } from "next/font/google"
import "./globals.css"
import { ToastProvider } from "@/components/ui/toast"
import { Suspense } from "react"
import { SessionBootstrap } from "@/components/auth/session-bootstrap"

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  weight: ["400", "500", "600", "700"],
  display: "swap",
})

export const metadata: Metadata = {
  title: "IAPFSAI GST Cloud — GST Records and Return Preparation Workspace",
  description: "Manage GSTIN records, prepare invoice-backed return drafts, collaborate with accountants and access scoped read-only APIs. Government filing integrations are not yet connected.",
  openGraph: {
    title: "IAPFSAI GST Cloud",
    description: "GST Records and Return Preparation Workspace",
    type: "website",
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={manrope.variable}>
      <body className={`antialiased min-h-screen bg-slate-50 text-slate-900 ${manrope.className}`}>
        <ToastProvider>
          <SessionBootstrap />
          <Suspense fallback={<div className="flex h-screen items-center justify-center">Loading...</div>}>
            {children}
          </Suspense>
        </ToastProvider>
      </body>
    </html>
  )
}
