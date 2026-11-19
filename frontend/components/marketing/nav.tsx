"use client"
// SKILL.md B7 Navigation: floating, translucent, blur backdrop
// SKILL.md B6 Icons: using lucide as functional equivalent
// SKILL.md B2 Spacing tokens throughout
import Link from "next/link"
import { useState, useEffect } from "react"
import { Menu, X } from "lucide-react"
import { cn } from "@/lib/utils"

const navLinks = [
  { label: "Features", href: "#features" },
  { label: "How it works", href: "#how-it-works" },
  { label: "Pricing", href: "/pricing" },
  { label: "Documentation", href: "/developer/docs" },
]

export function MarketingNav() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20)
    window.addEventListener("scroll", handler, { passive: true })
    return () => window.removeEventListener("scroll", handler)
  }, [])

  return (
    // SKILL.md B7: floating bar, not flush against top
    <nav
      className={cn(
        "fixed top-4 left-1/2 -translate-x-1/2 z-50 w-full max-w-5xl px-4 transition-all duration-500",
        "ease-[cubic-bezier(0.22,1,0.36,1)]"
      )}
      aria-label="Main navigation"
    >
      {/* SKILL.md B7: translucent surface with blur */}
      <div
        className={cn(
          "flex items-center justify-between px-6 py-3 rounded-2xl border transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
          scrolled
            ? "bg-[#0f172a]/90 backdrop-blur-xl border-white/10 shadow-2xl shadow-black/20"
            : "bg-[#0f172a]/70 backdrop-blur-md border-white/8"
        )}
      >
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5 group" aria-label="IAPFSAI GST Cloud home">
          <div className="w-8 h-8 bg-blue-600 rounded-xl flex items-center justify-center group-hover:bg-blue-500 transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]">
            <span className="text-white font-bold text-sm">IA</span>
          </div>
          <span className="text-white font-semibold text-sm hidden sm:block">IAPFSAI GST Cloud</span>
        </Link>

        {/* Desktop nav links */}
        <div className="hidden md:flex items-center gap-1">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="px-4 py-2 text-sm font-medium text-white/70 hover:text-white rounded-xl hover:bg-white/8 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active-press"
            >
              {link.label}
            </Link>
          ))}
        </div>

        {/* CTA */}
        <div className="hidden md:flex items-center gap-3">
          <Link
            href="/auth/login"
            className="px-4 py-2 text-sm font-semibold text-white/80 hover:text-white transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
          >
            Sign in
          </Link>
          <Link
            href="/auth/register"
            // SKILL.md B2: 8px vertical, 12px horizontal padding for main buttons
            className="px-3 py-2 bg-blue-600 hover:bg-blue-500 active:scale-[0.98] text-white text-sm font-semibold rounded-xl transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent"
          >
            Start free trial
          </Link>
        </div>

        {/* Mobile hamburger — SKILL.md B7: animated icon transform */}
        <button
          onClick={() => setOpen((o) => !o)}
          className="md:hidden p-2 text-white/70 hover:text-white rounded-xl hover:bg-white/8 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
        >
          {/* SKILL.md B7: menu toggle animates between states */}
          <span
            className="block transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{ transform: open ? "rotate(90deg)" : "rotate(0deg)" }}
          >
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </span>
        </button>
      </div>

      {/* SKILL.md B7: mobile menu — full height panel */}
      <div
        id="mobile-menu"
        className={cn(
          "md:hidden mt-2 rounded-2xl border border-white/10 overflow-hidden",
          "bg-[#0f172a]/95 backdrop-blur-xl",
          "transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
          open ? "max-h-96 opacity-100" : "max-h-0 opacity-0 pointer-events-none"
        )}
        aria-hidden={!open}
      >
        {/* SKILL.md B7: links arrive one after another, 60ms step */}
        <div className="p-4 flex flex-col gap-1">
          {navLinks.map((link, i) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className="px-4 py-3 text-sm font-medium text-white/70 hover:text-white rounded-xl hover:bg-white/8 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{
                // SKILL.md B7: 60ms step between items
                transitionDelay: open ? `${i * 60}ms` : "0ms",
                transform: open ? "translateY(0)" : "translateY(8px)",
                opacity: open ? 1 : 0,
              }}
            >
              {link.label}
            </Link>
          ))}
          <div className="mt-3 pt-3 border-t border-white/10 flex flex-col gap-2">
            <Link href="/auth/login" onClick={() => setOpen(false)}
              className="px-4 py-3 text-sm font-semibold text-white/80 hover:text-white rounded-xl hover:bg-white/8 text-center transition-colors duration-300">
              Sign in
            </Link>
            <Link href="/auth/register" onClick={() => setOpen(false)}
              className="px-4 py-3 bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold rounded-xl text-center transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]">
              Start free trial
            </Link>
          </div>
        </div>
      </div>
    </nav>
  )
}
