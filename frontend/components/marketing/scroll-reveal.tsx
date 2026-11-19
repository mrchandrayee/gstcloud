"use client"
// SKILL.md B7: Scroll reveals using IntersectionObserver
// Elements rise Spacing-400 (32px) and fade in over 600–800ms
// base curve: cubic-bezier(0.22,1,0.36,1)
// Reveals once — does not replay on scroll up
// prefers-reduced-motion: immediate full opacity, no translateY

import { useEffect, useRef, useState } from "react"
import { cn } from "@/lib/utils"

interface ScrollRevealProps {
  children: React.ReactNode
  className?: string
  delay?: number  // ms
  duration?: number  // ms, default 700
}

export function ScrollReveal({ children, className, delay = 0, duration = 700 }: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)
  const [reduced, setReduced] = useState(false)

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
    setTimeout(() => setReduced(mq.matches), 0)
  }, [])

  useEffect(() => {
    const el = ref.current
    if (!el) return
    // SKILL.md B7: IntersectionObserver, trigger once
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true)
          observer.disconnect()
        }
      },
      { threshold: 0.1 }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <div
      ref={ref}
      className={cn(className)}
      style={reduced ? {} : {
        opacity: visible ? 1 : 0,
        // SKILL.md B7: Spacing-400 = 32px rise
        transform: visible ? "translateY(0px)" : "translateY(32px)",
        transition: `opacity ${duration}ms cubic-bezier(0.22,1,0.36,1) ${delay}ms, transform ${duration}ms cubic-bezier(0.22,1,0.36,1) ${delay}ms`,
      }}
    >
      {children}
    </div>
  )
}
