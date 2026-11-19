import { Badge } from "@/components/ui/badge"
import { InvoiceStatus } from "@/types/business"

const cfg: Record<InvoiceStatus, { label: string; variant: "success" | "info" | "warning" | "error" | "default" }> = {
  draft:         { label: "Draft",          variant: "default" },
  submitted:     { label: "Submitted",      variant: "info"    },
  irn_generated: { label: "IRN Generated",  variant: "success" },
  cancelled:     { label: "Cancelled",      variant: "error"   },
  failed:        { label: "Failed",         variant: "error"   },
}

export function InvoiceStatusBadge({ status }: { status: InvoiceStatus }) {
  const { label, variant } = cfg[status] ?? cfg.draft
  return <Badge variant={variant} dot>{label}</Badge>
}
