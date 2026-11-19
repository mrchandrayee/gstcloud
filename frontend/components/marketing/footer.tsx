// SKILL.md B10: footer with privacy policy, terms links
// SKILL.md B1: Manrope font inherited
import Link from "next/link"

const footerLinks = {
  Product: [
    { label: "Features", href: "#features" },
    { label: "Pricing", href: "/pricing" },
    { label: "API Documentation", href: "/developer/docs" },
    { label: "Changelog", href: "#" },
  ],
  Solutions: [
    { label: "For Businesses", href: "/auth/register?type=business" },
    { label: "For Accountants", href: "/auth/register?type=accountant" },
    { label: "For Developers", href: "/auth/register?type=developer" },
    { label: "Enterprise", href: "#contact" },
  ],
  Company: [
    { label: "About IAPFSAI", href: "#" },
    { label: "Contact", href: "#contact" },
    { label: "Blog", href: "#" },
    { label: "Careers", href: "#" },
  ],
  Legal: [
    { label: "Privacy Policy", href: "/privacy" },
    { label: "Terms of Service", href: "/terms" },
    { label: "Cookie Policy", href: "/cookies" },
    { label: "Security", href: "#" },
  ],
}

export function MarketingFooter() {
  return (
    // SKILL.md B4: dark section uses #181818
    <footer className="bg-[#181818] border-t border-white/8" aria-label="Site footer">
      <div className="max-w-6xl mx-auto px-6 pt-16 pb-8">
        {/* Logo + tagline */}
        <div className="mb-12">
          <div className="flex items-center gap-2.5 mb-3">
            <div className="w-8 h-8 bg-blue-600 rounded-xl flex items-center justify-center">
              <span className="text-white font-bold text-sm">IA</span>
            </div>
            <span className="text-white font-semibold text-sm">IAPFSAI GST Cloud</span>
          </div>
          {/* SKILL.md B1: Body 6 — 14px regular */}
          <p className="text-sm font-normal leading-5 text-white/50 max-w-xs">
            GST infrastructure for modern Indian businesses. Generate IRNs, manage compliance, integrate APIs.
          </p>
        </div>

        {/* Footer nav columns */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-12">
          {Object.entries(footerLinks).map(([section, links]) => (
            <div key={section}>
              {/* SKILL.md B1: Caption 3 — 12px semibold */}
              <p className="text-xs font-semibold leading-4 text-white/40 uppercase tracking-widest mb-4">
                {section}
              </p>
              <ul className="space-y-3" role="list">
                {links.map((link) => (
                  <li key={link.label}>
                    {/* SKILL.md B1: Body 6 — 14px regular */}
                    <Link
                      href={link.href}
                      className="text-sm font-normal leading-5 text-white/60 hover:text-white transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="pt-8 border-t border-white/8 flex flex-col sm:flex-row items-center justify-between gap-4">
          {/* SKILL.md B1: Caption 5 — 12px regular */}
          <p className="text-xs font-normal leading-4 text-white/40">
            &copy; {new Date().getFullYear()} IAPFSAI Technologies Private Limited. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            <Link href="/privacy" className="text-xs font-normal text-white/40 hover:text-white/70 transition-colors duration-300">
              Privacy Policy
            </Link>
            <Link href="/terms" className="text-xs font-normal text-white/40 hover:text-white/70 transition-colors duration-300">
              Terms of Service
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
