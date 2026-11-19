"use client"
import { Button } from "@/components/ui/button"
import { Preview, Section, CodeBlock } from "../_components/preview"
import { Plus, Download, ArrowRight, Trash2, Check } from "lucide-react"
import { useState } from "react"

export default function ButtonsPage() {
  const [loading, setLoading] = useState(false)

  const simulate = () => {
    setLoading(true)
    setTimeout(() => setLoading(false), 2000)
  }

  return (
    <div className="max-w-4xl space-y-10">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 mb-1">Buttons</h1>
        <p className="text-gray-500">All button variants, sizes, and states.</p>
      </div>

      <Section title="Variants">
        <Preview>
          <div className="flex flex-wrap gap-3">
            <Button variant="primary">Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="outline">Outline</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="danger">Danger</Button>
            <Button variant="success">Success</Button>
          </div>
        </Preview>
        <CodeBlock>{`<Button variant="primary">Primary</Button>
<Button variant="secondary">Secondary</Button>
<Button variant="outline">Outline</Button>
<Button variant="ghost">Ghost</Button>
<Button variant="danger">Danger</Button>
<Button variant="success">Success</Button>`}</CodeBlock>
      </Section>

      <Section title="Sizes">
        <Preview>
          <div className="flex flex-wrap items-center gap-3">
            <Button size="xs">Extra Small</Button>
            <Button size="sm">Small</Button>
            <Button size="md">Medium</Button>
            <Button size="lg">Large</Button>
          </div>
        </Preview>
      </Section>

      <Section title="With Icons">
        <Preview>
          <div className="flex flex-wrap gap-3">
            <Button iconLeft={<Plus className="w-4 h-4" />}>Add Item</Button>
            <Button variant="outline" iconLeft={<Download className="w-4 h-4" />}>Export</Button>
            <Button variant="ghost" iconRight={<ArrowRight className="w-4 h-4" />}>Continue</Button>
            <Button variant="danger" iconLeft={<Trash2 className="w-4 h-4" />}>Delete</Button>
          </div>
        </Preview>
        <CodeBlock>{`<Button iconLeft={<Plus className="w-4 h-4" />}>Add Item</Button>
<Button variant="outline" iconLeft={<Download className="w-4 h-4" />}>Export</Button>
<Button variant="ghost" iconRight={<ArrowRight className="w-4 h-4" />}>Continue</Button>`}</CodeBlock>
      </Section>

      <Section title="Loading State">
        <Preview>
          <div className="flex flex-wrap gap-3">
            <Button loading>Processing...</Button>
            <Button variant="outline" loading>Loading</Button>
            <Button onClick={simulate} loading={loading}>
              {loading ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </Preview>
        <CodeBlock>{`<Button loading>Processing...</Button>
// Click to trigger:
<Button onClick={simulate} loading={loading}>Save Changes</Button>`}</CodeBlock>
      </Section>

      <Section title="Disabled">
        <Preview>
          <div className="flex flex-wrap gap-3">
            <Button disabled>Disabled Primary</Button>
            <Button variant="outline" disabled>Disabled Outline</Button>
            <Button variant="success" disabled iconLeft={<Check className="w-4 h-4" />}>Completed</Button>
          </div>
        </Preview>
      </Section>

      <Section title="Full Width">
        <Preview className="max-w-sm">
          <div className="space-y-3">
            <Button className="w-full">Create Account</Button>
            <Button variant="outline" className="w-full">Sign In with Google</Button>
          </div>
        </Preview>
      </Section>
    </div>
  )
}
