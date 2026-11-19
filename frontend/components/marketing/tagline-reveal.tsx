"use client"
// SKILL.md B11: Mandatory tagline reveal section
// Words transition from muted (~30% opacity) to full color in reading order
// Uses IntersectionObserver per word — no unthrottled scroll listener
// prefers-reduced-motion: show full color immediately, no animation

import { useEffect, useRef, useState } from "react"
import { cn } from "@/lib/utils"

interface TaglineRevealProps {
  line1: string
  line2: string
  className?: string
}

function RevealWord({ word, delay, reduced }: { word: string; delay: number; reduced: boolean }) {
  const ref = useRef<HTMLSpanElement>(null)
  const [active, setActive] = useState(false)

  useEffect(() => {
    if (reduced) { setTimeout(() => setActive(true), 0); return }
    const el = ref.current
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setActive(true); observer.disconnect() } },
      { threshold: 0.1, rootMargin: "0px 0px -60px 0px" }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [reduced])

  return (
    <span
      ref={ref}
      style={{
        // SKILL.md B11: starts at ~30% opacity, transitions to full
        // SKILL.md B7: base curve, never linear
        opacity: active ? 1 : 0.28,
        transitionDelay: active ? `${delay}ms` : "0ms",
        transitionProperty: "opacity, color",
        transitionDuration: "600ms",
        transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
        // color transitions from muted white to full white
        color: active ? "#ffffff" : "#6b7280",
      }}
      className="inline-block mx-[0.18em]"
    >
      {word}
    </span>
  )
}

export function TaglineReveal({ line1, line2, className }: TaglineRevealProps) {
  const [reduced, setReduced] = useState(false)

  useEffect(() => {
    // SKILL.md B11: prefers-reduced-motion — full color immediately
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
    setTimeout(() => setReduced(mq.matches), 0)
    const handler = (e: MediaQueryListEvent) => setReduced(e.matches)
    mq.addEventListener("change", handler)
    return () => mq.removeEventListener("change", handler)
  }, [])

  const words1 = line1.split(" ")
  const words2 = line2.split(" ")
  const allWords = [...words1, ...words2]

  return (
    // SKILL.md B4: dark section background #000000
    <section
      className={cn("bg-[#000000] py-24 md:py-32 px-6 overflow-hidden", className)}
      aria-label="Core benefit statement"
    >
      <div className="max-w-4xl mx-auto text-center">
        {/* SKILL.md B11: Heading 2–3 depending on line count, max-width like hero */}
        {/* SKILL.md B1: Heading 3 = text-4xl semibold */}
        <p
          className="text-4xl md:text-5xl font-semibold leading-tight md:leading-none"
          aria-label={`${line1} ${line2}`}
          // SKILL.md B5: hero-like max width capped
          style={{ maxWidth: "680px", margin: "0 auto" }}
        >
          {/* Line 1 */}
          <span className="block mb-3">
            {words1.map((word, i) => (
              <RevealWord
                key={`l1-${i}`}
                word={word}
                delay={i * 80}
                reduced={reduced}
              />
            ))}
          </span>
          {/* Line 2 */}
          <span className="block">
            {words2.map((word, i) => (
              <RevealWord
                key={`l2-${i}`}
                word={word}
                delay={(words1.length + i) * 80}
                reduced={reduced}
              />
            ))}
          </span>
        </p>
      </div>
    </section>
  )
}
