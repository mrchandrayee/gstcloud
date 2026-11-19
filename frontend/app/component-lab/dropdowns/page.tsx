"use client"
import { Dropdown, SelectDropdown } from "@/components/ui/dropdown"
import { Preview, Section } from "../_components/preview"
import { Button } from "@/components/ui/button"
import { MoreHorizontal, Edit, Trash2, Copy, Eye, Download, ChevronDown } from "lucide-react"
import { useState } from "react"

export default function DropdownsPage() {
  const [state, setState] = useState("")
  const [env, setEnv] = useState("sandbox")

  return (
    <div className="max-w-4xl space-y-10">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 mb-1">Dropdowns</h1>
        <p className="text-gray-500">Action menus, select dropdowns, alignment options.</p>
      </div>

      <Section title="Action Menu (Row Actions)">
        <Preview>
          <div className="flex items-center gap-6">
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl w-72">
              <div>
                <p className="text-sm font-medium text-gray-900">27AABCU9603R1ZM</p>
                <p className="text-xs text-gray-500">ACME Technologies Pvt Ltd</p>
              </div>
              <Dropdown
                align="right"
                trigger={
                  <Button variant="ghost" size="sm">
                    <MoreHorizontal className="w-4 h-4" />
                  </Button>
                }
                items={[
                  { label: "View Details", icon: <Eye className="w-4 h-4" />, onClick: () => {} },
                  { label: "Edit GSTIN", icon: <Edit className="w-4 h-4" />, onClick: () => {} },
                  { label: "Copy GSTIN", icon: <Copy className="w-4 h-4" />, onClick: () => {} },
                  { separator: true, label: "" },
                  { label: "Delete", icon: <Trash2 className="w-4 h-4" />, danger: true, onClick: () => {} },
                ]}
              />
            </div>
          </div>
        </Preview>
      </Section>

      <Section title="Select Dropdown">
        <Preview>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-md">
            <SelectDropdown
              value={state}
              onChange={setState}
              placeholder="Select State"
              options={[
                { value: "27", label: "Maharashtra" },
                { value: "29", label: "Karnataka" },
                { value: "07", label: "Delhi" },
                { value: "33", label: "Tamil Nadu" },
                { value: "24", label: "Gujarat" },
              ]}
            />
            <SelectDropdown
              value={env}
              onChange={setEnv}
              options={[
                { value: "sandbox", label: "Sandbox" },
                { value: "production", label: "Production" },
              ]}
            />
          </div>
          {state && <p className="text-sm text-gray-600 mt-3">Selected state code: <strong>{state}</strong></p>}
        </Preview>
      </Section>

      <Section title="With Left-align and Right-align">
        <Preview>
          <div className="flex items-start justify-between">
            <Dropdown
              align="left"
              trigger={
                <Button variant="outline" size="sm" iconRight={<ChevronDown className="w-4 h-4" />}>
                  Actions
                </Button>
              }
              items={[
                { label: "Export CSV", icon: <Download className="w-4 h-4" />, onClick: () => {} },
                { label: "Export PDF", icon: <Download className="w-4 h-4" />, onClick: () => {} },
              ]}
            />
            <Dropdown
              align="right"
              trigger={
                <Button variant="outline" size="sm" iconRight={<ChevronDown className="w-4 h-4" />}>
                  Options
                </Button>
              }
              items={[
                { label: "Settings", onClick: () => {} },
                { separator: true, label: "" },
                { label: "Logout", danger: true, onClick: () => {} },
              ]}
            />
          </div>
        </Preview>
      </Section>
    </div>
  )
}
