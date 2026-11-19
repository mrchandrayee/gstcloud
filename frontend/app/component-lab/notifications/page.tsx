"use client"
import { Button } from "@/components/ui/button"
import { useToast } from "@/components/ui/toast"
import { Preview, Section } from "../_components/preview"

export default function NotificationsPage() {
  const { success, error, warning, info } = useToast()

  return (
    <div className="max-w-4xl space-y-10">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 mb-1">Notifications & Toasts</h1>
        <p className="text-gray-500">Toast messages that appear from bottom-right. Click buttons to trigger them.</p>
      </div>

      <Section title="Toast Types" description="Click each button to see the toast appear">
        <Preview>
          <div className="flex flex-wrap gap-3">
            <Button
              variant="success"
              size="sm"
              onClick={() => success("IRN Generated", "Invoice INV/2024/001 has been registered successfully.")}
            >
              Show Success
            </Button>
            <Button
              variant="danger"
              size="sm"
              onClick={() => error("Generation Failed", "GSTIN verification failed. Please retry.")}
            >
              Show Error
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => warning("Credentials Expiring", "Your sandbox API key expires in 7 days.")}
            >
              Show Warning
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => info("New Update", "IAPFSAI GST Cloud v2.1 is now available.")}
            >
              Show Info
            </Button>
          </div>
        </Preview>
      </Section>

      <Section title="Common Use Cases">
        <Preview>
          <div className="flex flex-wrap gap-3">
            <Button size="sm" variant="outline"
              onClick={() => success("Saved", "Your changes have been saved.")}>
              Save Changes
            </Button>
            <Button size="sm" variant="outline"
              onClick={() => success("Copied!", "IRN copied to clipboard.")}>
              Copy IRN
            </Button>
            <Button size="sm" variant="outline"
              onClick={() => error("Session Expired", "Please sign in again.")}>
              Session Error
            </Button>
            <Button size="sm" variant="outline"
              onClick={() => warning("Production Mode", "You are now operating in Production environment.")}>
              Switch to Production
            </Button>
          </div>
        </Preview>
      </Section>
    </div>
  )
}
