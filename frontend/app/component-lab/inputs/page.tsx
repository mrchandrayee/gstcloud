"use client"
import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"
import { Preview, Section, CodeBlock } from "../_components/preview"
import { Search, Mail, Building2 } from "lucide-react"

export default function InputsPage() {
  return (
    <div className="max-w-4xl space-y-10">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 mb-1">Inputs & Forms</h1>
        <p className="text-gray-500">Text fields, selects, and form controls.</p>
      </div>

      <Section title="Basic Inputs">
        <Preview>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-xl">
            <Input label="Email address" placeholder="you@company.com" type="email" />
            <Input label="Company Name" placeholder="ACME Pvt Ltd" />
            <Input label="GSTIN" placeholder="27AABCU9603R1ZM" />
            <Input label="Mobile" placeholder="9876543210" type="tel" />
          </div>
        </Preview>
      </Section>

      <Section title="With Icons">
        <Preview>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-xl">
            <Input
              label="Search"
              placeholder="Search invoices..."
              iconLeft={<Search className="w-4 h-4" />}
            />
            <Input
              label="Email"
              placeholder="admin@company.com"
              type="email"
              iconLeft={<Mail className="w-4 h-4" />}
            />
            <Input
              label="Organisation"
              placeholder="Enter company name"
              iconLeft={<Building2 className="w-4 h-4" />}
            />
          </div>
        </Preview>
        <CodeBlock>{`<Input
  label="Search"
  placeholder="Search invoices..."
  iconLeft={<Search className="w-4 h-4" />}
/>`}</CodeBlock>
      </Section>

      <Section title="Validation States">
        <Preview>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-xl">
            <Input
              label="GSTIN"
              defaultValue="INVALID123"
              error="Invalid GSTIN format. Must be 15 characters."
            />
            <Input
              label="Email"
              defaultValue="valid@company.com"
              hint="This email will be used for all communications."
            />
          </div>
        </Preview>
      </Section>

      <Section title="Sizes">
        <Preview>
          <div className="space-y-3 max-w-sm">
            <Input inputSize="sm" placeholder="Small input" label="Small" />
            <Input inputSize="md" placeholder="Medium input (default)" label="Medium" />
            <Input inputSize="lg" placeholder="Large input" label="Large" />
          </div>
        </Preview>
      </Section>

      <Section title="Select / Dropdown">
        <Preview>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-xl">
            <Select
              label="Account Type"
              options={[
                { value: "", label: "Select account type" },
                { value: "business", label: "Business Owner" },
                { value: "accountant", label: "Accountant / CA" },
                { value: "developer", label: "Developer / Integrator" },
              ]}
            />
            <Select
              label="State"
              options={[
                { value: "", label: "Select state" },
                { value: "27", label: "Maharashtra" },
                { value: "29", label: "Karnataka" },
                { value: "07", label: "Delhi" },
                { value: "33", label: "Tamil Nadu" },
              ]}
            />
          </div>
        </Preview>
        <CodeBlock>{`<Select
  label="Account Type"
  options={[
    { value: "business", label: "Business Owner" },
    { value: "accountant", label: "Accountant / CA" },
  ]}
/>`}</CodeBlock>
      </Section>
    </div>
  )
}
