"use client"
import {
  ResponsiveContainer, AreaChart, Area,
  BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend
} from "recharts"
import { Preview, Section } from "../_components/preview"

const daily = [
  { date: "Jan 9", successful: 45, failed: 2 },
  { date: "Jan 10", successful: 52, failed: 1 },
  { date: "Jan 11", successful: 38, failed: 3 },
  { date: "Jan 12", successful: 61, failed: 0 },
  { date: "Jan 13", successful: 48, failed: 2 },
  { date: "Jan 14", successful: 55, failed: 1 },
  { date: "Jan 15", successful: 42, failed: 1 },
]

const endpoints = [
  { name: "IRN Generate", calls: 420 },
  { name: "IRN Cancel", calls: 85 },
  { name: "GSTIN Detail", calls: 310 },
  { name: "E-Way Bill", calls: 190 },
  { name: "Auth Token", calls: 540 },
]

const statusData = [
  { name: "Success", value: 94.5 },
  { name: "Failed", value: 5.5 },
]

const COLORS = ["#2563EB", "#DC2626"]

export default function ChartsPage() {
  return (
    <div className="max-w-4xl space-y-10">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 mb-1">Charts</h1>
        <p className="text-gray-500">Line, area, bar, and donut charts using Recharts.</p>
      </div>

      <Section title="Area Chart — API Requests Over Time">
        <Preview>
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={daily} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="gSuccess" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2563EB" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="gFailed" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#DC2626" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#DC2626" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="date" tick={{ fontSize: 12, fill: "#94a3b8" }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fontSize: 12, fill: "#94a3b8" }} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0", boxShadow: "0 4px 12px rgba(0,0,0,0.08)" }} />
              <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
              <Area type="monotone" dataKey="successful" stroke="#2563EB" fill="url(#gSuccess)" strokeWidth={2} name="Successful" dot={false} />
              <Area type="monotone" dataKey="failed" stroke="#DC2626" fill="url(#gFailed)" strokeWidth={2} name="Failed" dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </Preview>
      </Section>

      <Section title="Bar Chart — API Usage by Endpoint">
        <Preview>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={endpoints} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#94a3b8" }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fontSize: 12, fill: "#94a3b8" }} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0" }} />
              <Bar dataKey="calls" fill="#2563EB" radius={[6, 6, 0, 0]} name="API Calls" maxBarSize={48} />
            </BarChart>
          </ResponsiveContainer>
        </Preview>
      </Section>

      <Section title="Donut Chart — Success Rate">
        <Preview>
          <div className="flex items-center gap-8">
            <div className="relative">
              <ResponsiveContainer width={200} height={200}>
                <PieChart>
                  <Pie data={statusData} cx="50%" cy="50%" innerRadius={60} outerRadius={85} dataKey="value" paddingAngle={3}>
                    {statusData.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: 12 }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <p className="text-2xl font-bold text-gray-900">94.5%</p>
                <p className="text-xs text-gray-500">Success</p>
              </div>
            </div>
            <div className="space-y-3">
              {statusData.map((d, i) => (
                <div key={d.name} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ background: COLORS[i] }} />
                  <span className="text-sm text-gray-700">{d.name}</span>
                  <span className="text-sm font-semibold text-gray-900 ml-2">{d.value}%</span>
                </div>
              ))}
            </div>
          </div>
        </Preview>
      </Section>
    </div>
  )
}
