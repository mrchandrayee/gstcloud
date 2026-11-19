"use client"

import { cn } from "@/lib/utils"

interface StatusBadgeProps {
  status: string
  className?: string
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const statusConfig: Record<string, { color: string; label: string }> = {
    active: { color: "bg-green-100 text-green-800 border-green-200", label: "Active" },
    inactive: { color: "bg-gray-100 text-gray-800 border-gray-200", label: "Inactive" },
    pending: { color: "bg-yellow-100 text-yellow-800 border-yellow-200", label: "Pending" },
    verified: { color: "bg-blue-100 text-blue-800 border-blue-200", label: "Verified" },
    failed: { color: "bg-red-100 text-red-800 border-red-200", label: "Failed" },
    generated: { color: "bg-green-100 text-green-800 border-green-200", label: "Generated" },
    cancelled: { color: "bg-red-100 text-red-800 border-red-200", label: "Cancelled" },
    success: { color: "bg-green-100 text-green-800 border-green-200", label: "Success" },
    error: { color: "bg-red-100 text-red-800 border-red-200", label: "Error" },
    operational: { color: "bg-green-100 text-green-800 border-green-200", label: "Operational" },
    degraded: { color: "bg-yellow-100 text-yellow-800 border-yellow-200", label: "Degraded" },
    outage: { color: "bg-red-100 text-red-800 border-red-200", label: "Outage" },
    open: { color: "bg-blue-100 text-blue-800 border-blue-200", label: "Open" },
    in_progress: { color: "bg-yellow-100 text-yellow-800 border-yellow-200", label: "In Progress" },
    resolved: { color: "bg-green-100 text-green-800 border-green-200", label: "Resolved" },
    closed: { color: "bg-gray-100 text-gray-800 border-gray-200", label: "Closed" },
    submitted: { color: "bg-blue-100 text-blue-800 border-blue-200", label: "Submitted" },
    under_review: { color: "bg-yellow-100 text-yellow-800 border-yellow-200", label: "Under Review" },
    approved: { color: "bg-green-100 text-green-800 border-green-200", label: "Approved" },
    rejected: { color: "bg-red-100 text-red-800 border-red-200", label: "Rejected" },
  }

  const config = statusConfig[status.toLowerCase()] || {
    color: "bg-gray-100 text-gray-800 border-gray-200",
    label: status,
  }

  return (
    <span
      className={cn(
        "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border",
        config.color,
        className
      )}
    >
      {config.label}
    </span>
  )
}
