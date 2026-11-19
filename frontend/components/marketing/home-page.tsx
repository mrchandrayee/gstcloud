"use client"
// SKILL.md A3: Layout A — Classic hero + sections
// SKILL.md A2: Structure: hero → problem/solution → benefits → how it works → proof → tagline → FAQ → CTA
// SKILL.md B: All visual rules applied
// SKILL.md B10: semantic HTML throughout

import Link from "next/link"
import { MarketingNav } from "@/components/marketing/nav"
import { MarketingFooter } from "@/components/marketing/footer"
import { TaglineReveal } from "@/components/marketing/tagline-reveal"
import { ScrollReveal } from "@/components/marketing/scroll-reveal"
import {
  Zap, FileText, Shield, Users, Code, BarChart3,
  CheckCircle, ArrowRight, Building2, ChevronDown,
} from "lucide-react"

// SKILL.md B8: realistic logo names for social proof
const logoNames = [
  "Veritas Corp", "Metro Retail", "DataFlow Systems",
  "QuickBooks India", "Sunrise Traders", "ACME Technologies",
]

// SKILL.md A5: benefit bullets — bold benefit + specific proof
const benefits = [
  {
    icon: Zap,
    title: "IRN in under 2 seconds",
    body: "Connect once, generate e-invoices in real time. No manual uploads, no portal logins, no waiting.",
  },
  {
    icon: FileText,
    title: "One place for every GSTIN",
    body: "Add all your registrations. Each GSTIN gets its own invoice history, compliance status, and credentials.",
  },
  {
    icon: Users,
    title: "Built for CA firms too",
    body: "Manage 10 or 200 clients from a single account. Switch context in one click — no separate logins.",
  },
  {
    icon: Code,
    title: "API-first from day one",
    body: "REST endpoints for IRN generation, cancellation, E-Way Bills, and GSTIN lookup. Sandbox included.",
  },
  {
    icon: Shield,
    title: "IRP-connected, not proxied",
    body: "Your invoices go directly to the government IRP through authorized GSP channels — not a middleman.",
  },
  {
    icon: BarChart3,
    title: "Filing calendar across all clients",
    body: "See GSTR-1 and GSTR-3B deadlines for every client on one screen. Overdue filings surface to the top.",
  },
]

// SKILL.md A2: How it works — 3 steps
const steps = [
  {
    num: "01",
    title: "Register and add your GSTIN",
    body: "Sign up in 2 minutes. Add your GSTIN, complete OTP verification with the authorized signatory, and you're ready.",
  },
  {
    num: "02",
    title: "Connect your software or use the portal",
    body: "Use our web portal directly, or integrate via REST API. We provide sandbox credentials and sample code on day one.",
  },
  {
    num: "03",
    title: "Generate, manage, and report",
    body: "Issue IRNs, cancel within the allowed window, generate E-Way Bills, and download GST reports — all in one screen.",
  },
]

// SKILL.md B8: realistic testimonials — believable names, no filler words
const testimonials = [
  {
    quote: "We cut our invoice processing from 3 hours a day to 11 minutes. The API integration with our ERP took one afternoon.",
    name: "Priya Nair",
    title: "CFO, Veritas Corporation",
    initials: "PN",
  },
  {
    quote: "Managing 24 client GSTINs from one dashboard has changed how our firm operates. The filing calendar alone saves us every week.",
    name: "CA Rohit Sharma",
    title: "Principal, Sharma & Associates",
    initials: "RS",
  },
  {
    quote: "The sandbox environment is production-accurate. We integrated, tested, and went live in 4 days. The API documentation is the clearest I've seen.",
    name: "Suresh Nambiar",
    title: "CTO, DataFlow Systems",
    initials: "SN",
  },
]

// SKILL.md A2: FAQ — 8 questions
const faqs = [
  {
    q: "Is this connected to the actual government IRP?",
    a: "Yes. IAPFSAI GST Cloud connects to the Invoice Registration Portal through authorized GSP channels. The sandbox environment uses mock responses. Production connections require approval and are clearly marked.",
  },
  {
    q: "What is the difference between Sandbox and Production?",
    a: "Sandbox uses simulated responses — no IRNs are legally registered. Production issues real IRNs that are legally binding tax documents. You must complete onboarding and receive approval before accessing Production.",
  },
  {
    q: "Can I use this as a CA firm managing multiple clients?",
    a: "Yes. The Accountant workspace lets you manage any number of client organizations from one login. Each client's data is isolated. You can assign team members to specific clients with controlled permissions.",
  },
  {
    q: "How do I integrate with my existing ERP or billing software?",
    a: "Use the REST API. After registration, you get a Client ID and Client Secret. The Developer workspace includes a Postman-like playground, full API documentation, and code examples in cURL, JavaScript, and Python.",
  },
  {
    q: "What is the minimum commitment?",
    a: "None. The Free plan has no time limit or credit card requirement. Paid plans are month to month. You can cancel anytime from your billing settings.",
  },
  {
    q: "How many GSTINs can I add?",
    a: "Free: 1 GSTIN. Starter: 3. Growth: 25. Enterprise: unlimited. You can add GSTINs from different states under one account.",
  },
  {
    q: "Is E-Way Bill generation included?",
    a: "Yes. E-Way Bill generation, cancellation, and vehicle number updates are included on all plans. E-Way Bills are linked to your existing IRNs where applicable.",
  },
  {
    q: "What happens when I hit my monthly IRN quota?",
    a: "You receive a warning at 80%. At 100%, API calls return a quota error. You can upgrade your plan or enable pay-as-you-go overage at ₹0.50 per IRN from your billing settings.",
  },
]

export default function MarketingHomePage() {
  return (
    <div className="min-h-screen bg-[#000000]" style={{ fontFamily: "var(--font-manrope), Manrope, sans-serif" }}>
      {/* SKILL.md B10: skip link */}
      <a href="#main-content" className="skip-link">Skip to content</a>

      {/* SKILL.md B7: floating nav */}
      <MarketingNav />

      <main id="main-content">
        {/* ── SECTION 1: HERO ─────────────────────────────────────────── */}
        {/* SKILL.md B4: flat dark background, no gradient */}
        {/* SKILL.md B5: heading gradient #FFFFFF → #9B9B9B on dark */}
        <section
          className="relative pt-40 pb-24 md:pt-48 md:pb-32 px-6 overflow-hidden"
          aria-label="Hero"
        >
          {/* Subtle radial glow — decorative, behind content */}
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none"
            style={{
              background: "radial-gradient(ellipse 80% 60% at 50% -10%, rgba(37,99,235,0.18) 0%, transparent 70%)",
            }}
          />

          <div className="relative max-w-5xl mx-auto">
            {/* SKILL.md A4: proof signal above fold */}
            <div className="flex justify-center mb-8">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-white/12 bg-white/5 backdrop-blur-sm">
                <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" aria-hidden="true" />
                {/* SKILL.md B1: Caption 3 — 12px semibold */}
                <span className="text-xs font-semibold leading-4 text-white/70">
                  Trusted by 1,000+ Indian businesses
                </span>
              </div>
            </div>

            {/* SKILL.md B5: heading max-width 680px, meaningful line breaks */}
            {/* SKILL.md B1: Heading 1 = text-6xl semibold */}
            {/* SKILL.md B5: gradient #FFFFFF → #9B9B9B */}
            <h1
              className="text-5xl md:text-6xl font-semibold leading-none text-center mb-6"
              style={{ maxWidth: "680px", margin: "0 auto 24px" }}
            >
              <span className="text-gradient-dark block">
                GST e-invoicing that
              </span>
              <span className="text-gradient-dark block">
                actually works
              </span>
            </h1>

            {/* SKILL.md B5: subheadline max-width 680px */}
            {/* SKILL.md B1: Body 3 = text-base regular, Title 2 = text-lg medium */}
            <p
              className="text-lg font-medium leading-7 text-center text-white/60 mb-10"
              style={{ maxWidth: "560px", margin: "0 auto 40px" }}
            >
              Generate IRNs in under 2 seconds. Manage every GSTIN, client, and filing deadline from one platform. Free to start — no credit card needed.
            </p>

            {/* SKILL.md A4: one primary CTA above fold */}
            {/* SKILL.md B2: buttons — 8px vertical, 12px horizontal */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
              <Link
                href="/auth/register"
                className="group inline-flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-500 active:scale-[0.98] text-white text-base font-semibold leading-6 rounded-xl transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-offset-2 focus-visible:ring-offset-black shadow-lg shadow-blue-600/20"
              >
                Start free trial
                <ArrowRight className="w-4 h-4 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1" />
              </Link>
              <Link
                href="#how-it-works"
                className="inline-flex items-center gap-2 px-6 py-3 border border-white/15 hover:border-white/30 hover:bg-white/5 active:scale-[0.98] text-white text-base font-semibold leading-6 rounded-xl transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/30 focus-visible:ring-offset-2 focus-visible:ring-offset-black"
              >
                See how it works
              </Link>
            </div>

            {/* SKILL.md A4: proof signal — logo strip */}
            {/* SKILL.md B8: realistic company names */}
            <div className="text-center">
              {/* SKILL.md B1: Caption 4 — 12px medium */}
              <p className="text-xs font-medium leading-4 text-white/30 uppercase tracking-widest mb-5">
                Trusted by businesses across India
              </p>
              <div className="flex flex-wrap items-center justify-center gap-6 md:gap-10">
                {logoNames.map((name) => (
                  <span
                    key={name}
                    className="text-sm font-semibold leading-5 text-white/25 hover:text-white/45 transition-colors duration-300"
                  >
                    {name}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ── SECTION 2: PROBLEM → SOLUTION ───────────────────────────── */}
        {/* SKILL.md A2: mid page argument starts here */}
        <section className="bg-[#0f172a] py-20 md:py-28 px-6" aria-labelledby="problem-heading">
          <div className="max-w-5xl mx-auto">
            <ScrollReveal>
              {/* SKILL.md B1: Heading 5 = text-2xl semibold */}
              <h2 id="problem-heading" className="text-2xl font-semibold leading-8 text-center text-white mb-4">
                The old way wastes hours every week
              </h2>
              {/* SKILL.md B1: Body 3 = text-base regular */}
              <p className="text-base font-normal leading-6 text-center text-white/50 max-w-xl mx-auto mb-14">
                Manual portal logins. Spreadsheet exports. Chasing clients for GSTINs.
                IAPFSAI GST Cloud replaces all of it with one connected system.
              </p>
            </ScrollReveal>

            {/* Before / After comparison */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <ScrollReveal delay={0}>
                {/* SKILL.md B4: no single-side borders, no gradients */}
                <div className="rounded-2xl border border-red-500/15 bg-red-950/10 p-8">
                  {/* SKILL.md B1: Title 3 = text-base medium */}
                  <p className="text-base font-medium leading-6 text-red-400 mb-5">Before IAPFSAI GST Cloud</p>
                  <ul className="space-y-4" role="list">
                    {[
                      "Log in to the government portal for every invoice",
                      "Export data manually, re-import to your ERP",
                      "Miss filing deadlines because reminders live in a spreadsheet",
                      "One portal login per GSTIN — multiply by 20 clients",
                      "No visibility into what your team has done",
                    ].map((item) => (
                      <li key={item} className="flex items-start gap-3">
                        <span className="w-5 h-5 rounded-full border border-red-500/30 flex items-center justify-center shrink-0 mt-0.5" aria-hidden="true">
                          <span className="w-2 h-0.5 bg-red-400 rounded" />
                        </span>
                        {/* SKILL.md B1: Body 6 = text-sm regular */}
                        <span className="text-sm font-normal leading-5 text-white/50">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </ScrollReveal>

              <ScrollReveal delay={80}>
                <div className="rounded-2xl border border-blue-500/20 bg-blue-950/15 p-8">
                  <p className="text-base font-medium leading-6 text-blue-400 mb-5">With IAPFSAI GST Cloud</p>
                  <ul className="space-y-4" role="list">
                    {[
                      "IRN generated via API in under 2 seconds",
                      "ERP connected directly — invoices flow automatically",
                      "Filing calendar shows every client's deadlines in one view",
                      "All client GSTINs in one account with one login",
                      "Every action logged with who did what and when",
                    ].map((item) => (
                      <li key={item} className="flex items-start gap-3">
                        <CheckCircle className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" aria-hidden="true" />
                        <span className="text-sm font-normal leading-5 text-white/70">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </ScrollReveal>
            </div>
          </div>
        </section>

        {/* ── SECTION 3: BENEFITS ──────────────────────────────────────── */}
        <section id="features" className="bg-[#000000] py-20 md:py-28 px-6" aria-labelledby="benefits-heading">
          <div className="max-w-5xl mx-auto">
            <ScrollReveal>
              <h2 id="benefits-heading" className="text-2xl font-semibold leading-8 text-center text-white mb-3">
                Everything your GST workflow needs
              </h2>
              <p className="text-base font-normal leading-6 text-center text-white/50 max-w-lg mx-auto mb-14">
                Built for businesses, CA firms, and developers. Each workspace shows only what&apos;s relevant to you.
              </p>
            </ScrollReveal>

            {/* SKILL.md A5: 6 benefit bullets — bold benefit + specific detail */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {benefits.map((b, i) => (
                <ScrollReveal key={b.title} delay={i * 60}>
                  {/* SKILL.md B3: nested radius — outer 2xl (16px), inner xl (12px) = 16-4gap */}
                  {/* SKILL.md B4: border all around, no gradients */}
                  <div className="group rounded-2xl border border-white/8 bg-white/3 hover:bg-white/5 hover:border-white/15 p-6 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]">
                    <div className="w-10 h-10 rounded-xl bg-blue-600/15 border border-blue-500/20 flex items-center justify-center mb-4 group-hover:bg-blue-600/25 transition-colors duration-300">
                      <b.icon className="w-5 h-5 text-blue-400" aria-hidden="true" />
                    </div>
                    {/* SKILL.md B1: Title 3 = text-base medium */}
                    <p className="text-base font-semibold leading-6 text-white mb-2">{b.title}</p>
                    {/* SKILL.md B1: Body 6 = text-sm regular */}
                    <p className="text-sm font-normal leading-5 text-white/50">{b.body}</p>
                  </div>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </section>

        {/* ── SECTION 4: TAGLINE REVEAL (MANDATORY B11) ──────────────── */}
        <TaglineReveal
          line1="Compliance is not a task."
          line2="Make it a system."
        />

        {/* ── SECTION 5: HOW IT WORKS ──────────────────────────────────── */}
        <section id="how-it-works" className="bg-[#0f172a] py-20 md:py-28 px-6" aria-labelledby="how-heading">
          <div className="max-w-4xl mx-auto">
            <ScrollReveal>
              <h2 id="how-heading" className="text-2xl font-semibold leading-8 text-center text-white mb-3">
                Up and running in under 10 minutes
              </h2>
              <p className="text-base font-normal leading-6 text-center text-white/50 max-w-lg mx-auto mb-14">
                No implementation partner needed. No lengthy onboarding call.
              </p>
            </ScrollReveal>

            {/* SKILL.md A2: 3 steps */}
            <div className="space-y-6">
              {steps.map((step, i) => (
                <ScrollReveal key={step.num} delay={i * 100}>
                  <div className="flex items-start gap-6 p-6 rounded-2xl border border-white/8 bg-white/3">
                    {/* SKILL.md B1: Heading 4 = text-3xl semibold */}
                    <span className="text-3xl font-semibold leading-9 text-blue-600/40 w-12 shrink-0 text-center">
                      {step.num}
                    </span>
                    <div>
                      {/* SKILL.md B1: Title 2 = text-lg medium */}
                      <p className="text-lg font-semibold leading-7 text-white mb-2">{step.title}</p>
                      {/* SKILL.md B1: Body 6 = text-sm regular */}
                      <p className="text-sm font-normal leading-5 text-white/50">{step.body}</p>
                    </div>
                  </div>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </section>

        {/* ── SECTION 6: SOCIAL PROOF ──────────────────────────────────── */}
        <section className="bg-[#000000] py-20 md:py-28 px-6" aria-labelledby="proof-heading">
          <div className="max-w-5xl mx-auto">
            <ScrollReveal>
              {/* SKILL.md B1: Heading 5 = text-2xl semibold */}
              <h2 id="proof-heading" className="text-2xl font-semibold leading-8 text-center text-white mb-14">
                What our customers say
              </h2>
            </ScrollReveal>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {testimonials.map((t, i) => (
                <ScrollReveal key={t.name} delay={i * 80}>
                  <figure className="rounded-2xl border border-white/8 bg-white/3 p-6 h-full flex flex-col">
                    {/* SKILL.md B1: Body 3 = text-base regular */}
                    <blockquote className="text-base font-normal leading-6 text-white/70 flex-1 mb-6">
                      &ldquo;{t.quote}&rdquo;
                    </blockquote>
                    <figcaption className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-blue-600 flex items-center justify-center shrink-0" aria-hidden="true">
                        <span className="text-xs font-semibold text-white">{t.initials}</span>
                      </div>
                      <div>
                        {/* SKILL.md B1: Body 5 = text-sm medium */}
                        <p className="text-sm font-medium leading-5 text-white">{t.name}</p>
                        {/* SKILL.md B1: Caption 4 = text-xs medium */}
                        <p className="text-xs font-medium leading-4 text-white/40">{t.title}</p>
                      </div>
                    </figcaption>
                  </figure>
                </ScrollReveal>
              ))}
            </div>

            {/* Stats row */}
            <ScrollReveal delay={200}>
              <div className="mt-12 grid grid-cols-3 gap-6">
                {[
                  { stat: "1,247", label: "Active tenants" },
                  { stat: "48,291", label: "API calls today" },
                  { stat: "99.9%", label: "Platform uptime" },
                ].map((s) => (
                  <div key={s.stat} className="text-center">
                    {/* SKILL.md B1: Heading 4 = text-3xl semibold */}
                    <p className="text-3xl font-semibold leading-9 text-white mb-1">{s.stat}</p>
                    {/* SKILL.md B1: Caption 2 = text-sm regular */}
                    <p className="text-sm font-normal leading-5 text-white/40">{s.label}</p>
                  </div>
                ))}
              </div>
            </ScrollReveal>
          </div>
        </section>

        {/* ── SECTION 7: RISK REVERSAL ──────────────────────────────────── */}
        <section className="bg-[#0f172a] py-16 px-6" aria-label="Guarantee">
          <ScrollReveal>
            <div className="max-w-2xl mx-auto text-center">
              {/* SKILL.md B1: Title 1 = text-xl medium */}
              <p className="text-xl font-semibold leading-7 text-white mb-3">
                Start for free. No credit card. Cancel anytime.
              </p>
              {/* SKILL.md B1: Body 3 = text-base regular */}
              <p className="text-base font-normal leading-6 text-white/50">
                The Free plan has no time limit. Paid plans are billed monthly with no long-term contract.
                If you are not satisfied in the first 14 days on a paid plan, we will refund your payment.
              </p>
            </div>
          </ScrollReveal>
        </section>

        {/* ── SECTION 8: FAQ ────────────────────────────────────────────── */}
        <section className="bg-[#000000] py-20 md:py-28 px-6" aria-labelledby="faq-heading">
          <div className="max-w-2xl mx-auto">
            <ScrollReveal>
              {/* SKILL.md B1: Heading 5 = text-2xl semibold */}
              <h2 id="faq-heading" className="text-2xl font-semibold leading-8 text-center text-white mb-12">
                Frequently asked questions
              </h2>
            </ScrollReveal>

            {/* SKILL.md A7: FAQ in plain Q&A for AEO */}
            <dl className="space-y-4">
              {faqs.map((faq, i) => (
                <ScrollReveal key={faq.q} delay={i * 40}>
                  <div className="rounded-xl border border-white/8 overflow-hidden">
                    <details className="group">
                      <summary className="flex items-center justify-between gap-4 px-6 py-4 cursor-pointer list-none select-none hover:bg-white/3 transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]">
                        {/* SKILL.md B1: Body 5 = text-sm medium */}
                        <dt className="text-sm font-medium leading-5 text-white">{faq.q}</dt>
                        <ChevronDown
                          className="w-4 h-4 text-white/40 shrink-0 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-open:rotate-180"
                          aria-hidden="true"
                        />
                      </summary>
                      {/* SKILL.md B1: Body 6 = text-sm regular */}
                      <dd className="px-6 pb-5 text-sm font-normal leading-5 text-white/50 border-t border-white/8 pt-4">
                        {faq.a}
                      </dd>
                    </details>
                  </div>
                </ScrollReveal>
              ))}
            </dl>
          </div>
        </section>

        {/* ── SECTION 9: FINAL CTA (identical to top per A2) ──────────── */}
        <section className="bg-[#0f172a] py-24 md:py-32 px-6" aria-label="Call to action">
          <ScrollReveal>
            <div className="max-w-2xl mx-auto text-center">
              {/* SKILL.md B1: Heading 3 = text-4xl semibold */}
              {/* SKILL.md B5: gradient on heading */}
              <h2 className="text-4xl font-semibold leading-10 mb-5">
                <span className="text-gradient-dark">Ready to fix your GST workflow?</span>
              </h2>
              {/* SKILL.md B1: Body 3 = text-base regular */}
              <p className="text-base font-normal leading-6 text-white/50 mb-10 max-w-sm mx-auto">
                Join 1,247 businesses that handle e-invoices, filing deadlines, and API integration from one place.
              </p>
              {/* SKILL.md A4: one primary CTA */}
              {/* SKILL.md B2: buttons — 8px vertical, 12px horizontal */}
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link
                  href="/auth/register"
                  className="group inline-flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-500 active:scale-[0.98] text-white text-base font-semibold leading-6 rounded-xl transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 shadow-lg shadow-blue-600/20"
                >
                  Start free trial
                  <ArrowRight className="w-4 h-4 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1" />
                </Link>
                <Link
                  href="/pricing"
                  className="inline-flex items-center gap-2 px-6 py-3 border border-white/15 hover:border-white/30 hover:bg-white/5 active:scale-[0.98] text-white text-base font-semibold leading-6 rounded-xl transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/30"
                >
                  View pricing
                </Link>
              </div>
              {/* SKILL.md A4: risk reversal */}
              <p className="mt-5 text-xs font-normal leading-4 text-white/30">
                Free plan available. No credit card required. Cancel anytime.
              </p>
            </div>
          </ScrollReveal>
        </section>
      </main>

      <MarketingFooter />
    </div>
  )
}
