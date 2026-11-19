"use client"
import { StatCard } from "@/components/data-display/stat-card"
import { Preview, Section } from "../_components/preview"
import { FileText, TrendingUp, Users, Activity, AlertTriangle, Truck } from "lucide-react"

export default function StatsPage() {
  return (
    <div className="max-w-4xl space-y-10">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 mb-1">Stat Cards</h1>
        <p className="text-gray-500">KPI cards for dashboards. With icons, trends, subtitles.</p>
      </div>

      <Section title="Basic Stat Cards">
        <Preview>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <StatCard
              title="Total IRNs"
              value="4,821"
              subtitle="This month"
              icon={FileText}
              iconColor="blue"
            />
            <StatCard
              title="API Success Rate"
              value="98.5%"
              subtitle="Last 7 days"
              icon={TrendingUp}
              iconColor="green"
            />
            <StatCard
              title="Active GSTINs"
              value="12"
              subtitle="3 pending verification"
              icon={Users}
              iconColor="navy"
            />
          </div>
        </Preview>
      </Section>

      <Section title="With Trend Indicators">
        <Preview>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              title="API Calls"
              value="12,450"
              icon={Activity}
              iconColor="blue"
              trend={{ value: 12, label: "vs last month" }}
            />
            <StatCard
              title="Failed Requests"
              value="34"
              icon={AlertTriangle}
              iconColor="red"
              trend={{ value: -8, label: "vs last month" }}
            />
            <StatCard
              title="E-Way Bills"
              value="289"
              icon={Truck}
              iconColor="amber"
              trend={{ value: 5, label: "vs last month" }}
            />
            <StatCard
              title="Revenue (MRR)"
              value="₹1.2L"
              icon={TrendingUp}
              iconColor="green"
              trend={{ value: 18, label: "vs last month" }}
            />
          </div>
        </Preview>
      </Section>

      <Section title="Clickable Cards">
        <Preview>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <StatCard
              title="Pending Actions"
              value="5"
              subtitle="Click to review"
              icon={AlertTriangle}
              iconColor="amber"
              onClick={() => alert("Navigating to pending actions...")}
            />
            <StatCard
              title="Team Members"
              value="8"
              subtitle="2 pending invites"
              icon={Users}
              iconColor="purple"
              onClick={() => alert("Navigating to team...")}
            />
            <StatCard
              title="Invoices Today"
              value="23"
              subtitle="₹4.8L total value"
              icon={FileText}
              iconColor="blue"
              onClick={() => alert("Navigating to invoices...")}
            />
          </div>
        </Preview>
      </Section>
    </div>
  )
}
