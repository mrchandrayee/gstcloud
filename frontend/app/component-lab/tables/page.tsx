"use client"
import { DataTable } from "@/components/data-display/data-table"
import { Preview, Section } from "../_components/preview"
import { Badge } from "@/components/ui/badge"
import { CopyButton } from "@/components/ui/copy-button"
import { useToast } from "@/components/ui/toast"

const invoiceData = [
  { id: "1", number: "INV/2024/001", date: "15 Jan 2024", buyer: "Tech Solutions India LLP", amount: "₹1,18,000", status: "generated" },
  { id: "2", number: "INV/2024/002", date: "14 Jan 2024", buyer: "Global Traders Pvt Ltd", amount: "₹59,000", status: "generated" },
  { id: "3", number: "INV/2024/003", date: "13 Jan 2024", buyer: "Sunrise Enterprises", amount: "₹23,600", status: "cancelled" },
  { id: "4", number: "INV/2024/004", date: "12 Jan 2024", buyer: "Metro Retail Ltd", amount: "₹85,400", status: "generated" },
  { id: "5", number: "INV/2024/005", date: "11 Jan 2024", buyer: "Nexus Corp Pvt Ltd", amount: "₹42,100", status: "failed" },
]

const logData = [
  { id: "1", requestId: "REQ-1705312200-abc123", endpoint: "/invoice/generate", method: "POST", status: 200, time: "1,247ms" },
  { id: "2", requestId: "REQ-1705225200-xyz789", endpoint: "/gstin/27AABCU9603R1ZM", method: "GET", status: 200, time: "423ms" },
  { id: "3", requestId: "REQ-1705139100-mno456", endpoint: "/invoice/cancel", method: "POST", status: 400, time: "189ms" },
  { id: "4", requestId: "REQ-1705051800-pqr012", endpoint: "/auth/token", method: "POST", status: 200, time: "91ms" },
  { id: "5", requestId: "REQ-1704965400-stu345", endpoint: "/eway/generate", method: "POST", status: 200, time: "876ms" },
]

export default function TablesPage() {
  const { success } = useToast()

  return (
    <div className="max-w-4xl space-y-10">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 mb-1">Data Tables</h1>
        <p className="text-gray-500">Sortable, paginated tables with custom cell renderers.</p>
      </div>

      <Section title="Invoice Table — With Custom Cells">
        <Preview>
          <DataTable
            data={invoiceData}
            columns={[
              { key: "number", title: "Invoice No.", sortable: true, render: (row) => <span className="font-mono text-xs text-blue-600">{row.number}</span> },
              { key: "date", title: "Date", sortable: true },
              { key: "buyer", title: "Buyer", sortable: true },
              { key: "amount", title: "Amount", align: "right", sortable: true, render: (row) => <span className="font-semibold">{row.amount}</span> },
              {
                key: "status", title: "Status", align: "center",
                render: (row) => (
                  <Badge
                    variant={row.status === "generated" ? "success" : row.status === "cancelled" ? "default" : "error"}
                    dot
                  >
                    {row.status}
                  </Badge>
                )
              },
            ]}
            onRowClick={(row) => success("Invoice selected", `Opened ${row.number}`)}
          />
        </Preview>
      </Section>

      <Section title="API Logs Table — Copy Action">
        <Preview>
          <DataTable
            data={logData}
            columns={[
              {
                key: "requestId", title: "Request ID",
                render: (row) => (
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs text-gray-600">{row.requestId.slice(0, 20)}…</span>
                    <CopyButton text={row.requestId} />
                  </div>
                )
              },
              { key: "endpoint", title: "Endpoint", render: (row) => <span className="font-mono text-xs">{row.endpoint}</span> },
              {
                key: "method", title: "Method", align: "center",
                render: (row) => (
                  <Badge variant={row.method === "GET" ? "info" : "navy"}>{row.method}</Badge>
                )
              },
              {
                key: "status", title: "Status", align: "center",
                render: (row) => (
                  <Badge variant={row.status === 200 ? "success" : "error"}>{row.status}</Badge>
                )
              },
              { key: "time", title: "Duration", align: "right", render: (row) => <span className="font-mono text-xs">{row.time}</span> },
            ]}
          />
        </Preview>
      </Section>
    </div>
  )
}
