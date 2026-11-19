"use client"
import { Alert } from "@/components/feedback/alert"
import { Preview, Section } from "../_components/preview"

export default function AlertsPage() {
  return (
    <div className="max-w-4xl space-y-10">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 mb-1">Alerts</h1>
        <p className="text-gray-500">Inline alert messages for context-aware feedback.</p>
      </div>

      <Section title="Variants">
        <Preview>
          <div className="space-y-3">
            <Alert variant="info" title="Sandbox Mode Active">
              You are using the sandbox environment. Data here does not affect production.
            </Alert>
            <Alert variant="success" title="GSTIN Verified">
              27AABCU9603R1ZM has been successfully verified and is ready for API access.
            </Alert>
            <Alert variant="warning" title="Credentials Expiring Soon">
              Your sandbox API credentials expire in 7 days. Regenerate them before they expire.
            </Alert>
            <Alert variant="error" title="Production Access Rejected">
              Your production application was rejected. Please review the feedback and reapply.
            </Alert>
          </div>
        </Preview>
      </Section>

      <Section title="Dismissible Alerts">
        <Preview>
          <div className="space-y-3">
            <Alert variant="info" title="New Feature Available" dismissible>
              E-Way Bill generation is now available. Enable it from your GSTIN settings.
            </Alert>
            <Alert variant="warning" title="Action Required" dismissible>
              Complete your KYC to continue using the platform after March 31, 2024.
            </Alert>
          </div>
        </Preview>
      </Section>

      <Section title="Without Title">
        <Preview>
          <div className="space-y-3">
            <Alert variant="info">
              All API calls in sandbox mode are free and do not count against your production quota.
            </Alert>
            <Alert variant="warning">
              Production environment. All changes are real and will affect your business operations.
            </Alert>
          </div>
        </Preview>
      </Section>
    </div>
  )
}
