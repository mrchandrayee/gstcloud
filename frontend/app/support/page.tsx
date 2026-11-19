"use client"

import { useState } from "react"
import Link from "next/link"
import { AppLayout } from "@/components/layout/app-layout"
import { Breadcrumbs } from "@/components/ui/breadcrumbs"
import { Button } from "@/components/ui/button"
import {
  HelpCircle,
  BookOpen,
  MessageSquare,
  FileText,
  LifeBuoy,
  ExternalLink,
  ChevronDown,
  ArrowRight,
} from "lucide-react"

export default function HelpAndSupportPage() {
  const faqs = [
    {
      q: "What is an Invoice Reference Number (IRN)?",
      a: "An IRN is a unique 64-character hash computed by Government IRP portal using SHA-256 over Supplier GSTIN + FinYear + DocType + DocNo.",
    },
    {
      q: "Within what window can a generated IRN be cancelled?",
      a: "As per GSTN statutory regulations, an IRN can only be cancelled on the IRP portal within 24 hours of issuance. After 24 hours, you must issue a Credit Note (CRN).",
    },
    {
      q: "How do I switch between Sandbox and Production?",
      a: "Use the top header environment toggle switch. Sandbox simulates response codes without tax liability, whereas Production reports directly to Government NIC portals.",
    },
    {
      q: "Why did my API call return HTTP 403 Forbidden?",
      a: "In Production, your client requests must originate strictly from one of your registered and approved static IP addresses.",
    },
  ]

  const [openFaq, setOpenFaq] = useState<number | null>(0)

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        <Breadcrumbs items={[{ label: "Help & Documentation" }]} />

        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Developer Help & Support Desk</h1>
          <p className="text-sm text-slate-500 mt-1">
            Access integration guides, interactive documentation, raise support tickets, and review FAQs.
          </p>
        </div>

        {/* 3 Main Action Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link href="/documentation" className="p-6 bg-white border border-slate-200 rounded-2xl hover:border-blue-500 transition-colors shadow-sm block">
            <div className="p-3 bg-blue-50 text-blue-600 rounded-xl w-fit mb-3">
              <BookOpen className="w-6 h-6" />
            </div>
            <h2 className="font-bold text-sm text-slate-900">API Documentation</h2>
            <p className="text-xs text-slate-500 mt-1">Interactive documentation with code samples in cURL, Python, JS, Java & PHP.</p>
          </Link>

          <Link href="/support/tickets" className="p-6 bg-white border border-slate-200 rounded-2xl hover:border-blue-500 transition-colors shadow-sm block">
            <div className="p-3 bg-purple-50 text-purple-600 rounded-xl w-fit mb-3">
              <MessageSquare className="w-6 h-6" />
            </div>
            <h2 className="font-bold text-sm text-slate-900">Support Tickets</h2>
            <p className="text-xs text-slate-500 mt-1">Open priority engineering and compliance support requests directly with our team.</p>
          </Link>

          <Link href="/api-health" className="p-6 bg-white border border-slate-200 rounded-2xl hover:border-blue-500 transition-colors shadow-sm block">
            <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl w-fit mb-3">
              <LifeBuoy className="w-6 h-6" />
            </div>
            <h2 className="font-bold text-sm text-slate-900">Gateway Status</h2>
            <p className="text-xs text-slate-500 mt-1">Check real-time Government NIC IRP portal availability and uptime percentiles.</p>
          </Link>
        </div>

        {/* FAQ Accordion */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <h2 className="text-base font-bold text-slate-900">Frequently Asked Integration Questions</h2>
          <div className="divide-y divide-slate-100 text-xs">
            {faqs.map((faq, idx) => (
              <div key={idx} className="py-3">
                <button
                  onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                  className="w-full flex items-center justify-between text-left font-semibold text-slate-900 hover:text-blue-600"
                >
                  <span>{faq.q}</span>
                  <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${openFaq === idx ? "rotate-180" : ""}`} />
                </button>
                {openFaq === idx && (
                  <p className="mt-2 text-slate-600 leading-relaxed bg-slate-50 p-3 rounded-lg">
                    {faq.a}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppLayout>
  )
}
