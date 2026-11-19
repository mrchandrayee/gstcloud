"use client"

import { Filter, X } from "lucide-react"
import { Button } from "./button"
import { useState } from "react"
import { cn } from "@/lib/utils"

interface FilterOption {
  key: string
  label: string
  type: "select" | "checkbox" | "date"
  options?: { value: string; label: string }[]
}

interface FilterPanelProps {
  filters: FilterOption[]
  onApply: (filters: Record<string, unknown>) => void
  onReset: () => void
}

export function FilterPanel({ filters, onApply, onReset }: FilterPanelProps) {
  const [open, setOpen] = useState(false)
  const [values, setValues] = useState<Record<string, unknown>>({})

  const handleApply = () => {
    onApply(values)
    setOpen(false)
  }

  const handleReset = () => {
    setValues({})
    onReset()
    setOpen(false)
  }

  return (
    <div className="relative">
      <Button
        variant="outline"
        onClick={() => setOpen(!open)}
        className="gap-2"
      >
        <Filter className="w-4 h-4" />
        Filters
        {Object.keys(values).length > 0 && (
          <span className="ml-1 px-1.5 py-0.5 bg-blue-100 text-blue-700 text-xs rounded-full">
            {Object.keys(values).length}
          </span>
        )}
      </Button>

      {open && (
        <div className="absolute top-full right-0 mt-2 w-80 bg-white rounded-lg shadow-lg border border-gray-200 z-10">
          <div className="p-4 border-b border-gray-200 flex items-center justify-between">
            <h3 className="font-medium text-gray-900">Filters</h3>
            <button onClick={() => setOpen(false)}>
              <X className="w-5 h-5 text-gray-400 hover:text-gray-600" />
            </button>
          </div>
          <div className="p-4 space-y-4 max-h-96 overflow-y-auto">
            {filters.map((filter) => (
              <div key={filter.key}>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {filter.label}
                </label>
                {filter.type === "select" && (
                  <select
                    value={(values[filter.key] as string) || ""}
                    onChange={(e) =>
                      setValues({ ...values, [filter.key]: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="">All</option>
                    {filter.options?.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                )}
                {filter.type === "date" && (
                  <input
                    type="date"
                    value={(values[filter.key] as string) || ""}
                    onChange={(e) =>
                      setValues({ ...values, [filter.key]: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                )}
              </div>
            ))}
          </div>
          <div className="p-4 border-t border-gray-200 flex gap-2">
            <Button variant="outline" onClick={handleReset} className="flex-1">
              Reset
            </Button>
            <Button onClick={handleApply} className="flex-1">
              Apply
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
