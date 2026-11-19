"use client"
import { EmptyState } from "@/components/ui/empty-state"
import { Preview, Section } from "../_components/preview"
import { Button } from "@/components/ui/button"
import { FileText, Users, Activity, Plus } from "lucide-react"

export default function EmptyPage() {
  return (
    <div className="max-w-4xl space-y-10">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 mb-1">Empty States</h1>
        <p className="text-gray-500">Shown when a list or section has no data.</p>
      </div>

      <Section title="Sizes">
        <Preview>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="border border-dashed border-gray-200 rounded-xl">
              <EmptyState icon={FileText} title="No invoices" description="Create your first invoice" size="sm" />
            </div>
            <div className="border border-dashed border-gray-200 rounded-xl">
              <EmptyState icon={Users} title="No team members" description="Invite someone to get started" size="md"
                action={<Button size="sm"><Plus className="w-4 h-4" />Invite</Button>} />
            </div>
            <div className="border border-dashed border-gray-200 rounded-xl">
              <EmptyState icon={Activity} title="No API activity" description="Activity will appear here once you start making API calls" size="lg" />
            </div>
          </div>
        </Preview>
      </Section>

      <Section title="With Actions">
        <Preview>
          <div className="border border-dashed border-gray-200 rounded-xl">
            <EmptyState
              icon={FileText}
              title="No GSTINs added yet"
              description="Add your first GSTIN to start generating e-invoices and managing API access."
              size="lg"
              action={
                <div className="flex gap-3">
                  <Button>
                    <Plus className="w-4 h-4" />
                    Add GSTIN
                  </Button>
                  <Button variant="outline">Learn more</Button>
                </div>
              }
            />
          </div>
        </Preview>
      </Section>
    </div>
  )
}
