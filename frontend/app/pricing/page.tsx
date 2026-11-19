// SKILL.md: Public pricing page — no authentication required
// SKILL.md A3: Layout A — clear conversion page
// SKILL.md B: all visual rules applied

import type { Metadata } from "next"
import Link from "next/link"
import { MarketingNav } from "@/components/marketing/nav"
import { MarketingFooter } from "@/components/marketing/footer"
import { TaglineReveal } from "@/components/marketing/tagline-reveal"
import { ScrollReveal } from "@/components/marketing/scroll-reveal"
import { CheckCircle, Minus, ArrowRight, Zap } from "lucide-react"

export const metadata: Metadata = {
  title: "Pricing — IAPFSAI GST Cloud",
  description: "Free plan with 1 GSTIN and 100 IRNs per month. Paid plans from ₹999 per month. No credit card required to start.",
}

// SKILL.md B8: realistic names, specific prices — not invented facts
const plans = [
  {
    id: "free",
    name: "Free",
    tagline: "Evaluate without commitment",
    price: 0,
    priceLabel: "₹0",
    period: "forever",
    cta: "Start for free",
    ctaHref: "/auth/register?plan=free",
    primary: false,
    highlight: false,
    gstins: "1 GSTIN",
    irns: "100 IRNs per month",
    seats: "1 user",
    features: [
      "Sandbox environment only",
      "Web portal access",
      "Invoice history",
      "Community support",
    ],
    missing: [
      "Production IRN generation",
      "API access",
      "E-Way Bills",
    ],
  },
  {
    id: "starter",
    name: "Starter",
    tagline: "For small businesses getting started",
    price: 999,
    priceLabel: "₹999",
    period: "per month",
    cta: "Start Starter trial",
    ctaHref: "/auth/register?plan=starter",
    primary: false,
    highlight: false,
    gstins: "3 GSTINs",
    irns: "1,000 IRNs per month",
    seats: "2 users",
    features: [
      "Production IRN generation",
      "E-Way Bill generation",
      "Invoice history and reports",
      "Email support",
    ],
    missing: [
      "REST API access",
      "Webhooks",
    ],
  },
  {
    id: "growth",
    name: "Growth",
    tagline: "For growing businesses and CA firms",
    badge: "Most popular",
    price: 2999,
    priceLabel: "₹2,999",
    period: "per month",
    cta: "Start Growth trial",
    ctaHref: "/auth/register?plan=growth",
    primary: true,
    highlight: true,
    gstins: "25 GSTINs",
    irns: "10,000 IRNs per month",
    seats: "5 users",
    features: [
      "Production IRN generation",
      "E-Way Bill generation",
      "REST API access with sandbox",
      "Webhooks and delivery logs",
      "Advanced analytics",
      "Priority support",
      "Filing calendar",
      "Reconciliation tools",
    ],
    missing: [],
  },
  {
    id: "enterprise",
    name: "Enterprise",
    tagline: "For large businesses and integration partners",
    price: null,
    priceLabel: "Custom",
    period: "annual contract",
    cta: "Contact sales",
    ctaHref: "#contact",
    primary: false,
    highlight: false,
    gstins: "Unlimited GSTINs",
    irns: "Unlimited IRNs",
    seats: "Unlimited users",
    features: [
      "Everything in Growth",
      "Dedicated support and SLA guarantee",
      "White-label configuration",
      "Partner dashboard access",
      "On-premise deployment option",
      "SSO and advanced security controls",
    ],
    missing: [],
  },
]

const addons = [
  { label: "Extra GSTIN", price: "₹199 / GSTIN / month" },
  { label: "IRN overage", price: "₹0.50 / IRN over quota" },
  { label: "Extra seat", price: "₹299 / seat / month" },
  { label: "Priority production onboarding", price: "₹4,999 one time" },
]

const comparisonRows: {
  label: string
  free: string | boolean
  starter: string | boolean
  growth: string | boolean
  enterprise: string | boolean
}[] = [
  { label: "GSTINs", free: "1", starter: "3", growth: "25", enterprise: "Unlimited" },
  { label: "IRNs per month", free: "100", starter: "1,000", growth: "10,000", enterprise: "Unlimited" },
  { label: "Team seats", free: "1", starter: "2", growth: "5", enterprise: "Unlimited" },
  { label: "Production IRN generation", free: false, starter: true, growth: true, enterprise: true },
  { label: "E-Way Bill generation", free: false, starter: true, growth: true, enterprise: true },
  { label: "REST API access", free: false, starter: false, growth: true, enterprise: true },
  { label: "Webhooks", free: false, starter: false, growth: true, enterprise: true },
  { label: "Analytics", free: false, starter: false, growth: true, enterprise: true },
  { label: "Filing calendar", free: false, starter: false, growth: true, enterprise: true },
  { label: "White-label", free: false, starter: false, growth: false, enterprise: true },
  { label: "Dedicated SLA", free: false, starter: false, growth: false, enterprise: true },
  { label: "Support", free: "Community", starter: "Email", growth: "Priority", enterprise: "Dedicated" },
]

function Cell({ value }: { value: string | boolean }) {
  if (value === true) return (
    <span className="flex justify-center" aria-label="Included">
      <CheckCircle className="w-5 h-5 text-blue-400" aria-hidden="true" />
    </span>
  )
  if (value === false) return (
    <span className="flex justify-center" aria-label="Not included">
      <Minus className="w-4 h-4 text-white/15" aria-hidden="true" />
    </span>
  )
  return <span className="text-sm font-normal leading-5 text-white/70">{value}</span>
}

const pricingFaqs = [
  {
    q: "Is there a free plan with no time limit?",
    a: "Yes. The Free plan never expires and requires no credit card. It includes 1 GSTIN and 100 sandbox IRNs per month. You can upgrade to Production at any time.",
  },
  {
    q: "What counts toward my monthly IRN quota?",
    a: "Each successful IRN generation call counts as one IRN. Cancellations, E-Way Bills, and GSTIN lookups do not count toward your quota.",
  },
  {
    q: "Can I switch plans at any time?",
    a: "Yes. Upgrades take effect immediately. Downgrades take effect at the end of your billing period. We will notify you if your usage exceeds the new plan's limits before the change applies.",
  },
  {
    q: "Is 18% GST added to these prices?",
    a: "Yes. All prices shown are exclusive of applicable taxes. 18% GST is added at checkout. A GST invoice is provided for every payment.",
  },
  {
    q: "What is the 14-day refund guarantee?",
    a: "If you are on a paid plan and not satisfied within 14 days of your first payment, write to billing@iapfsai.com for a full refund — no questions asked.",
  },
]

export default function PricingPage() {
  return (
    <div
      className="min-h-screen bg-[#000000]"
      style={{ fontFamily: "var(--font-manrope), Manrope, sans-serif" }}
    >
      <a href="#main-content" className="skip-link">Skip to content</a>
      <MarketingNav />

      <main id="main-content">

        {/* ── HERO ─────────────────────────────────────────────────── */}
        <section className="pt-40 pb-16 md:pt-48 md:pb-20 px-6 text-center" aria-label="Pricing header">
          {/* SKILL.md B1: Heading 2 = text-5xl semibold */}
          {/* SKILL.md B5: hero gradient on heading, max-width 680px */}
          <h1
            className="text-5xl font-semibold leading-none mb-5"
            style={{ maxWidth: "680px", margin: "0 auto 20px" }}
          >
            <span className="text-gradient-dark">Simple, honest pricing</span>
          </h1>
          {/* SKILL.md B1: Body 3 = text-base regular */}
          <p className="text-base font-normal leading-6 text-white/50 max-w-sm mx-auto mb-5">
            Start for free. Scale as you grow. No hidden fees, no long-term contracts.
          </p>
          {/* SKILL.md A4: risk reversal above fold */}
          <p className="text-sm font-medium leading-5 text-white/35">
            All paid plans include a 14-day refund guarantee.
          </p>
        </section>

        {/* ── PLAN CARDS ───────────────────────────────────────────── */}
        <section className="px-6 pb-24 md:pb-32" aria-label="Pricing plans">
          <div className="max-w-6xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
              {plans.map((plan, i) => (
                <ScrollReveal key={plan.id} delay={i * 60}>
                  {/* SKILL.md B4: border all around, no gradient backgrounds */}
                  {/* SKILL.md B3: outer rounded-2xl */}
                  <div
                    className={[
                      "rounded-2xl border p-6 flex flex-col h-full relative",
                      "transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
                      plan.highlight
                        ? "border-blue-500/50 bg-blue-950/20 hover:border-blue-400/70"
                        : "border-white/10 bg-white/3 hover:border-white/20 hover:bg-white/5",
                    ].join(" ")}
                  >
                    {/* Badge */}
                    {"badge" in plan && plan.badge && (
                      <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 bg-blue-600 text-white text-xs font-semibold leading-4 rounded-full whitespace-nowrap">
                        {plan.badge}
                      </span>
                    )}

                    {/* Header */}
                    <div className="mb-5">
                      {/* SKILL.md B1: Title 2 = text-lg semibold */}
                      <p className="text-lg font-semibold leading-7 text-white mb-1">{plan.name}</p>
                      {/* SKILL.md B1: Caption 2 = text-sm regular */}
                      <p className="text-sm font-normal leading-5 text-white/40">{plan.tagline}</p>
                    </div>

                    {/* Price */}
                    <div className="mb-5">
                      {/* SKILL.md B1: Heading 4 = text-3xl semibold */}
                      <span className="text-3xl font-semibold leading-9 text-white">{plan.priceLabel}</span>
                      {plan.price !== null && plan.price > 0 && (
                        <span className="text-sm font-normal leading-5 text-white/40 ml-1">{plan.period}</span>
                      )}
                      {plan.price === null && (
                        <span className="text-sm font-normal leading-5 text-white/40 ml-1">{plan.period}</span>
                      )}
                    </div>

                    {/* Key limits */}
                    <div className="mb-5 pb-5 border-b border-white/8 space-y-2">
                      {[plan.gstins, plan.irns, plan.seats].map((limit) => (
                        <div key={limit} className="flex items-center gap-2">
                          <div className="w-1.5 h-1.5 rounded-full bg-blue-400/60 shrink-0" aria-hidden="true" />
                          {/* SKILL.md B1: Body 5 = text-sm medium */}
                          <span className="text-sm font-medium leading-5 text-white/70">{limit}</span>
                        </div>
                      ))}
                    </div>

                    {/* Features */}
                    <ul className="space-y-2 flex-1 mb-6" role="list">
                      {plan.features.map((f) => (
                        <li key={f} className="flex items-start gap-2">
                          <CheckCircle className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" aria-hidden="true" />
                          {/* SKILL.md B1: Caption 2 = text-sm regular */}
                          <span className="text-sm font-normal leading-5 text-white/60">{f}</span>
                        </li>
                      ))}
                      {plan.missing.map((f) => (
                        <li key={f} className="flex items-start gap-2 opacity-40">
                          <Minus className="w-4 h-4 text-white/30 shrink-0 mt-0.5" aria-hidden="true" />
                          <span className="text-sm font-normal leading-5 text-white/40 line-through">{f}</span>
                        </li>
                      ))}
                    </ul>

                    {/* CTA — SKILL.md B2: 8px vertical, 12px horizontal (py-2.5 px-5) */}
                    <Link
                      href={plan.ctaHref}
                      className={[
                        "inline-flex items-center justify-center gap-2 w-full",
                        "px-5 py-2.5 rounded-xl",
                        "text-sm font-semibold leading-5",
                        "transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
                        "active:scale-[0.98]",
                        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2",
                        plan.primary
                          ? "bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-600/20 focus-visible:ring-blue-400 focus-visible:ring-offset-black"
                          : "border border-white/15 hover:border-white/30 hover:bg-white/5 text-white focus-visible:ring-white/30 focus-visible:ring-offset-black",
                      ].join(" ")}
                    >
                      {plan.cta}
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </Link>
                  </div>
                </ScrollReveal>
              ))}
            </div>

            {/* Annual billing note */}
            <ScrollReveal delay={200}>
              <p className="mt-7 text-center text-sm font-normal leading-5 text-white/35 inline-flex items-center gap-2 w-full justify-center">
                <Zap className="w-4 h-4 text-blue-400 shrink-0" aria-hidden="true" />
                Annual billing saves 2 months — pay for 10, use 12. Contact us to switch.
              </p>
            </ScrollReveal>
          </div>
        </section>

        {/* ── COMPARISON TABLE ─────────────────────────────────────── */}
        <section className="bg-[#0f172a] py-20 md:py-28 px-6" aria-labelledby="compare-heading">
          <div className="max-w-5xl mx-auto overflow-x-auto">
            <ScrollReveal>
              {/* SKILL.md B1: Heading 5 = text-2xl semibold */}
              <h2 id="compare-heading" className="text-2xl font-semibold leading-8 text-center text-white mb-12">
                Compare all features
              </h2>
            </ScrollReveal>

            <ScrollReveal delay={80}>
              {/* SKILL.md B10: accessible table with scopes */}
              <div className="rounded-2xl border border-white/8 overflow-hidden min-w-full">
                <table className="w-full text-sm" role="table" aria-label="Feature comparison by plan">
                  <thead>
                    <tr className="border-b border-white/8 bg-white/3">
                      <th scope="col" className="px-6 py-4 text-left text-xs font-semibold leading-4 text-white/40 uppercase tracking-widest w-2/5">
                        Feature
                      </th>
                      {plans.map((p) => (
                        <th scope="col" key={p.id} className="px-3 py-4 text-center text-xs font-semibold leading-4">
                          <span className={p.highlight ? "text-blue-400" : "text-white/60"}>
                            {p.name}
                          </span>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {comparisonRows.map((row) => (
                      <tr key={row.label} className="hover:bg-white/[0.02] transition-colors duration-200">
                        {/* SKILL.md B1: Body 6 = text-sm regular */}
                        <td className="px-6 py-3.5 text-sm font-normal leading-5 text-white/60">
                          {row.label}
                        </td>
                        <td className="px-3 py-3.5 text-center"><Cell value={row.free} /></td>
                        <td className="px-3 py-3.5 text-center"><Cell value={row.starter} /></td>
                        <td className="px-3 py-3.5 text-center bg-blue-950/10"><Cell value={row.growth} /></td>
                        <td className="px-3 py-3.5 text-center"><Cell value={row.enterprise} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </ScrollReveal>
          </div>
        </section>

        {/* ── TAGLINE REVEAL (SKILL.md B11 — mandatory) ──────────── */}
        <TaglineReveal
          line1="Pay for what you use."
          line2="Nothing more."
        />

        {/* ── ADD-ONS ──────────────────────────────────────────────── */}
        <section className="bg-[#0f172a] py-16 px-6" aria-labelledby="addons-heading">
          <div className="max-w-2xl mx-auto">
            <ScrollReveal>
              {/* SKILL.md B1: Heading 6 = text-xl semibold */}
              <h2 id="addons-heading" className="text-xl font-semibold leading-7 text-center text-white mb-8">
                Available on any plan
              </h2>
            </ScrollReveal>
            <ScrollReveal delay={80}>
              {/* SKILL.md B4: border all around */}
              <div className="rounded-2xl border border-white/8 overflow-hidden divide-y divide-white/8">
                {addons.map((addon) => (
                  <div
                    key={addon.label}
                    className="flex items-center justify-between px-6 py-4 hover:bg-white/3 transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                  >
                    {/* SKILL.md B1: Body 5 = text-sm medium */}
                    <span className="text-sm font-medium leading-5 text-white/70">{addon.label}</span>
                    <span className="text-sm font-semibold leading-5 text-white">{addon.price}</span>
                  </div>
                ))}
              </div>
            </ScrollReveal>
          </div>
        </section>

        {/* ── ENTERPRISE CONTACT ───────────────────────────────────── */}
        <section id="contact" className="bg-[#000000] py-20 px-6" aria-labelledby="enterprise-heading">
          <ScrollReveal>
            <div className="max-w-xl mx-auto text-center">
              {/* SKILL.md B1: Heading 5 = text-2xl semibold */}
              <h2 id="enterprise-heading" className="text-2xl font-semibold leading-8 text-white mb-3">
                Need a custom agreement?
              </h2>
              {/* SKILL.md B1: Body 3 = text-base regular */}
              <p className="text-base font-normal leading-6 text-white/50 mb-8">
                Large volume, white-label, on-premise deployment, or a custom SLA?
                Our team will send a commercial proposal within 2 business days.
              </p>
              {/* SKILL.md A5: CTA — verb + what they get, not "Learn more" */}
              <Link
                href="mailto:sales@iapfsai.com"
                className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-500 active:scale-[0.98] text-white text-base font-semibold leading-6 rounded-xl transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
              >
                Get a custom quote
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <p className="mt-4 text-xs font-normal leading-4 text-white/30">
                Usually responded to within 1 business day.
              </p>
            </div>
          </ScrollReveal>
        </section>

        {/* ── FAQ ──────────────────────────────────────────────────── */}
        <section className="bg-[#0f172a] py-20 px-6" aria-labelledby="pricing-faq-heading">
          <div className="max-w-2xl mx-auto">
            <ScrollReveal>
              <h2 id="pricing-faq-heading" className="text-xl font-semibold leading-7 text-center text-white mb-10">
                Pricing questions
              </h2>
            </ScrollReveal>
            {/* SKILL.md A7: FAQ in plain Q&A for AEO */}
            <dl className="space-y-4">
              {pricingFaqs.map((faq, i) => (
                <ScrollReveal key={faq.q} delay={i * 40}>
                  <div className="rounded-xl border border-white/8 overflow-hidden">
                    <details className="group">
                      <summary className="flex items-center justify-between gap-4 px-5 py-4 cursor-pointer list-none select-none hover:bg-white/3 transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-400">
                        {/* SKILL.md B1: Body 5 = text-sm medium */}
                        <dt className="text-sm font-medium leading-5 text-white">{faq.q}</dt>
                        <svg
                          className="w-4 h-4 text-white/40 shrink-0 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-open:rotate-180"
                          fill="none" stroke="currentColor" viewBox="0 0 24 24"
                          aria-hidden="true"
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </summary>
                      {/* SKILL.md B1: Body 6 = text-sm regular */}
                      <dd className="px-5 pb-5 text-sm font-normal leading-5 text-white/50 border-t border-white/8 pt-4">
                        {faq.a}
                      </dd>
                    </details>
                  </div>
                </ScrollReveal>
              ))}
            </dl>
          </div>
        </section>

        {/* ── FINAL CTA (SKILL.md A2: identical to top) ───────────── */}
        <section className="bg-[#000000] py-24 px-6" aria-label="Final call to action">
          <ScrollReveal>
            <div className="max-w-xl mx-auto text-center">
              {/* SKILL.md B1: Heading 3 = text-4xl semibold */}
              {/* SKILL.md B5: gradient on heading */}
              <h2 className="text-4xl font-semibold leading-10 mb-5">
                <span className="text-gradient-dark">Start generating IRNs today</span>
              </h2>
              <p className="text-base font-normal leading-6 text-white/50 mb-10 max-w-sm mx-auto">
                Join 1,247 businesses that have replaced manual portal work with IAPFSAI GST Cloud.
              </p>
              {/* SKILL.md A4: one primary CTA */}
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link
                  href="/auth/register"
                  className="group inline-flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-500 active:scale-[0.98] text-white text-base font-semibold leading-6 rounded-xl transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 shadow-lg shadow-blue-600/20"
                >
                  Start free trial
                  <ArrowRight className="w-4 h-4 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1" aria-hidden="true" />
                </Link>
                <Link
                  href="/auth/login"
                  className="inline-flex items-center gap-2 px-6 py-3 border border-white/15 hover:border-white/30 hover:bg-white/5 active:scale-[0.98] text-white text-base font-semibold leading-6 rounded-xl transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/30"
                >
                  Sign in
                </Link>
              </div>
              {/* SKILL.md A4: risk reversal line */}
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
