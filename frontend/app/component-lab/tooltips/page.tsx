"use client"
import { Tooltip } from "@/components/ui/tooltip"
import { Preview, Section } from "../_components/preview"
import { Button } from "@/components/ui/button"
import { Info, HelpCircle, Copy, Trash2 } from "lucide-react"

export default function TooltipsPage() {
  return (
    <div className="max-w-4xl space-y-10">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 mb-1">Tooltips</h1>
        <p className="text-gray-500">Hover over elements to see the tooltip. 4 positioning options.</p>
      </div>

      <Section title="Positions">
        <Preview>
          <div className="flex items-center justify-center gap-8 py-8">
            <Tooltip content="Tooltip on top" side="top">
              <Button variant="outline" size="sm">Top</Button>
            </Tooltip>
            <Tooltip content="Tooltip on bottom" side="bottom">
              <Button variant="outline" size="sm">Bottom</Button>
            </Tooltip>
            <Tooltip content="Tooltip on left" side="left">
              <Button variant="outline" size="sm">Left</Button>
            </Tooltip>
            <Tooltip content="Tooltip on right" side="right">
              <Button variant="outline" size="sm">Right</Button>
            </Tooltip>
          </div>
        </Preview>
      </Section>

      <Section title="On Icon Buttons">
        <Preview>
          <div className="flex items-center gap-4">
            <Tooltip content="Copy GSTIN">
              <button className="p-2 rounded-lg hover:bg-gray-100 text-gray-500 transition-colors">
                <Copy className="w-4 h-4" />
              </button>
            </Tooltip>
            <Tooltip content="Delete this GSTIN" side="bottom">
              <button className="p-2 rounded-lg hover:bg-red-50 text-gray-500 hover:text-red-600 transition-colors">
                <Trash2 className="w-4 h-4" />
              </button>
            </Tooltip>
            <Tooltip content="GSTIN must be 15 characters in the format: NNAAAANNNNAANNAN" side="right">
              <button className="p-2 rounded-lg hover:bg-blue-50 text-gray-400 hover:text-blue-600 transition-colors">
                <HelpCircle className="w-4 h-4" />
              </button>
            </Tooltip>
            <Tooltip content="Learn about API access tokens" side="top">
              <button className="p-2 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors">
                <Info className="w-4 h-4" />
              </button>
            </Tooltip>
          </div>
        </Preview>
      </Section>
    </div>
  )
}
