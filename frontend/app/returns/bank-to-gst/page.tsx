"use client"

import { useState, useTransition } from "react"
import { AppLayout } from "@/components/layout/app-layout"
import { Button } from "@/components/ui/button"
import {
  UploadCloud,
  FileSpreadsheet,
  CheckCircle2,
  AlertCircle,
  Download,
  Copy,
  Check,
  Building2,
  Calendar,
  Landmark,
  ShieldCheck,
  TrendingDown,
  TrendingUp,
  CreditCard,
  Cloud,
  RefreshCw,
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
} from "lucide-react"

// Types
interface ParsedTx {
  id: string
  date: string
  particulars: string
  chqNo?: string
  type: 'CR' | 'DR'
  amount: number
  balance?: number
  category: 'SALES_B2C' | 'SALES_B2B' | 'EXPENSE_ITC' | 'EXPENSE_NO_ITC' | 'SALARY' | 'INTERNAL_TRANSFER' | 'TAX_PAYMENT' | 'REFUND' | 'OTHER'
  taxRate: number
  itcEligible: boolean
  taxableValue: number
  igst: number
  cgst: number
  sgst: number
}

interface AnalysisResponse {
  success: boolean
  analysisMode?: string
  filingReady?: boolean
  warnings?: string[]
  fullStatement: {
    metadata: {
      bankName: string
      accountNumber?: string
      accountName?: string
      periodFrom?: string
      periodTo?: string
      totalCredits: number
      totalDebits: number
      closingBalance?: number
    }
    summary: {
      totalCredits: number
      totalDebits: number
      salesTurnoverB2C: number
      salesTurnoverB2B: number
      taxableTurnover: number
      outputGst: { cgst: number; sgst: number; igst: number; total: number }
      itcExpenses: number
      inputGstClaimable: { cgst: number; sgst: number; igst: number; total: number }
      netTaxPayable: number
      isNil: boolean
    }
    transactions: ParsedTx[]
  }
  activePeriodStatement: {
    summary: {
      totalCredits: number
      totalDebits: number
      salesTurnoverB2C: number
      salesTurnoverB2B: number
      taxableTurnover: number
      outputGst: { cgst: number; sgst: number; igst: number; total: number }
      itcExpenses: number
      inputGstClaimable: { cgst: number; sgst: number; igst: number; total: number }
      netTaxPayable: number
      isNil: boolean
    }
    transactions: ParsedTx[]
  }
  gstr1Payload: any
  gstr3bSummary: any
}

const GST_API_BASE_URL = process.env.NEXT_PUBLIC_GST_API_URL || "https://gstapi.iapfsai.com"

// Axis Bank Statement Sample Text (demo data for parser testing)
const SAMPLE_AXIS_CSV = `Name :- IAPFSAI TECHNOLOGIES PRIVATE LIMITED
Statement of Account No - 925020038643888 for the period (From : 01/11/2026 To : 27/11/2026)
S.NO,Transaction Date (dd/mm/yyyy),Value Date (dd/mm/yyyy),Particulars,Amount(INR),Debit/Credit,Balance(INR),Cheque Number,Branch Name(SOL)
1,,,OPENING BALANCE,,,"3,801.41",,
2,01/11/2026,01/11/2026,UPI/P2A/332459418564/IMDAD  KH/SBIN/Payment/,"	5,000.00",CR,"8,801.41",," (4879) "
3,01/11/2026,01/11/2026,UPI/P2A/924472139316/SADIQ KOU/ICIC/Payment/,"	5,000.00",CR,"13,801.41",," (4879) "
4,01/11/2026,01/11/2026,UPI/P2A/524738250841/MOHAMMED /KKBK/Payment/,"	5,000.00",CR,"18,801.41",," (4879) "
5,01/11/2026,01/11/2026,UPI/P2A/630579813051/HANEEFUNNISA         /Advanc/State Bank Of India,"	18,000.00",DR,801.41,," (4879) "
6,02/11/2026,03/11/2026,UPI/P2A/174122352078/IMRAN PAS/JAKA/Payment/,"	100.00",CR,901.41,," (4879) "
7,03/11/2026,03/11/2026,UPI/P2A/834172029755/MOHAMMED /KKBK/Payment/,"	1,000.00",CR,"1,901.41",," (4879) "
8,03/11/2026,03/11/2026,UPI/P2A/057250037430/AM TRADER/IDFB/Payment/,"	2,000.00",CR,"3,901.41",," (4879) "
9,03/11/2026,03/11/2026,UPI/P2A/330482748835/AM TRADER/IDFB/Payment/,"	2,000.00",CR,"5,901.41",," (4879) "
10,03/11/2026,03/11/2026,UPI/P2A/335789886331/AM TRADER/IDFB/Payment/,"	1,000.00",CR,"6,901.41",," (4879) "
11,04/11/2026,04/11/2026,UPI/P2A/331472048511/MOHAMMED /YESB/Payment/,"	8,000.00",CR,"14,901.41",," (4879) "
12,05/11/2026,05/11/2026,ECOM PUR/FACEBOOK/0011243054000/051126/05:36/630805180123,"	3.00",DR,"14,898.41",," (4879) "
13,05/11/2026,05/11/2026,ECOM PUR/Facebook Indi/Rangareddy/051126/11:29/630911568738,"	300.00",DR,"14,598.41",," (4879) "
14,05/11/2026,05/11/2026,UPI/P2M/475299327905/Sunil Kumar Badola   /Paymen/AXIS BANK,"	110.00",DR,"14,488.41",," (4879) "
19,07/11/2026,07/11/2026,EDC/00019-00019-/M037348048790059,"	1,49,703.08",CR,"1,64,185.49",," (100) "
25,09/11/2026,09/11/2026,NEFT/260002592659/1/AW0005697505/Oct Salary/,"	1,50,000.00",DR,"9,074.49",," (4879) "
33,12/11/2026,12/11/2026,ECOM PUR/CLOUDFLARE/+18889935273/121126/14:16/631614837271,"	576.89",DR,"7,602.38",," (4879) "
34,13/11/2026,13/11/2026,Razorpay Software Pvt  Ltd  Fu,"	486.73",CR,"8,089.11",," (1506) "
37,15/11/2026,15/11/2026,EDC/00020-00020-/M037348048790059,"	34,380.50",CR,"41,682.61",," (100) "
40,17/11/2026,17/11/2026,UPI/P2A/704668016081/SABA   TABASSUM      /Paymen/Kotak Mahindra Bank,"	1,000.00",DR,"19,082.61",," (4879) "
41,18/11/2026,18/11/2026,UPI/P2M/162501902492/J M HOME SOLUTIONS   /Paymen/HDFC BANK LTD,"	4,400.00",DR,"14,682.61",," (4879) "
44,19/11/2026,19/11/2026,UPI/P2M/865330906222/facebookadsmanager   /UPIInt/AXIS BANK,"	1,000.00",DR,"13,632.61",," (4879) "
45,20/11/2026,20/11/2026,UPI/P2M/824387299251/Jio Prepaid Recharges/Paymen/YES BANK LIMITED YBS,"	349.00",DR,"13,283.61",," (4879) "
46,20/11/2026,20/11/2026,UPI/P2A/669083994359/CHAND RAYEE          /Iapfsa/Kotak Mahindra Bank,"	7,000.00",DR,"6,283.61",," (4879) "
48,22/11/2026,22/11/2026,UPI/P2M/178325531632/Delhivery Limited    /Paymen/YES BANK LIMITED YBS,"	762.14",DR,"5,446.47",," (4879) "
50,25/11/2026,25/11/2026,UPI/P2M/047423587210/INDIAN OIL CORPORATIO/Paymen/HDFC BANK LTD,"	675.00",DR,"2,771.47",," (4879) "
53,26/11/2026,26/11/2026,Monthly Service Chrgs OCT-26,"	100.00",DR,822.47,," (4879) "
54,26/11/2026,26/11/2026,GST @18% on Monthly Service Chrgs,"	18.00",DR,804.47,," (4879) "
55,,,TRANSACTION TOTAL DR/CR,"	2,17,355.15/	2,14,358.21",,,,
56,,,CLOSING BALANCE,,,804.47,,`

export default function BankToGstReturnsPage() {
  const [gstin, setGstin] = useState("29AAICI2992L1ZU")
  const [legalName, setLegalName] = useState("IAPFSAI TECHNOLOGIES PRIVATE LIMITED")
  const [returnPeriod, setReturnPeriod] = useState("112026") // Nov 2026
  const [filterRegistrationDate, setFilterRegistrationDate] = useState(true)
  const [effectiveDate, setEffectiveDate] = useState("17/11/2026")
  const [csvContent, setCsvContent] = useState("")
  const [fileName, setFileName] = useState("")
  
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<AnalysisResponse | null>(null)
  const [activeTab, setActiveTab] = useState<"summary" | "gstr1" | "gstr3b" | "transactions">("summary")
  const [copied, setCopied] = useState(false)
  const [savedToD1, setSavedToD1] = useState(false)
  const [searchTx, setSearchTx] = useState("")

  const activeData = filterRegistrationDate ? result?.activePeriodStatement : result?.fullStatement

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setFileName(file.name)
    const reader = new FileReader()
    reader.onload = (event) => {
      const text = event.target?.result as string
      setCsvContent(text)
      analyzeCsv(text)
    }
    reader.readAsText(file)
  }

  const handleLoadSample = () => {
    setFileName("Account_Statement_Report_27-11-2026.CSV (Axis Bank)")
    setCsvContent(SAMPLE_AXIS_CSV)
    analyzeCsv(SAMPLE_AXIS_CSV)
  }

  const analyzeCsv = async (content: string) => {
    setLoading(true)
    setError(null)
    setSavedToD1(false)

    try {
      // Connect to Hono Edge API
      const res = await fetch(`${GST_API_BASE_URL}/api/bank-parser/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          csvContent: content,
          gstin,
          returnPeriod,
          effectiveFromDate: filterRegistrationDate ? effectiveDate : undefined,
        }),
      })

      if (!res.ok) {
        throw new Error(`Server returned HTTP ${res.status}`)
      }

      const data: AnalysisResponse = await res.json()
      if (!data.success) {
        throw new Error((data as any).error || "Failed to parse bank statement")
      }

      setResult(data)
    } catch (err: any) {
      console.error(err)
      setError(err.message || "Failed to analyze statement. Check CSV format.")
    } finally {
      setLoading(false)
    }
  }

  const handleSaveToD1 = async () => {
    if (!result) return
    setLoading(true)
    try {
      const payload = {
        gstin,
        legalName,
        bankName: result.fullStatement.metadata.bankName,
        accountNumber: result.fullStatement.metadata.accountNumber || "N/A",
        periodFrom: result.fullStatement.metadata.periodFrom || "01/11/2026",
        periodTo: result.fullStatement.metadata.periodTo || "30/11/2026",
        totalCredits: result.fullStatement.summary.totalCredits,
        totalDebits: result.fullStatement.summary.totalDebits,
        closingBalance: result.fullStatement.metadata.closingBalance || 0,
        transactions: result.fullStatement.transactions,
      }

      const res = await fetch(`${GST_API_BASE_URL}/api/statements/save`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })

      if (!res.ok) throw new Error("Failed to save statement in D1")
      setSavedToD1(true)
      setTimeout(() => setSavedToD1(false), 4000)
    } catch (err: any) {
      alert("Error saving to D1: " + err.message)
    } finally {
      setLoading(false)
    }
  }

  const downloadGstr1Json = () => {
    if (!result) return
    const payload = result.gstr1Payload
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `GSTR1_${gstin}_${returnPeriod}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const copyGstr1Payload = () => {
    if (!result) return
    navigator.clipboard.writeText(JSON.stringify(result.gstr1Payload, null, 2))
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <AppLayout>
      <div className="space-y-6 max-w-7xl mx-auto">
        {/* Header Banner */}
        <div className="bg-gradient-to-r from-blue-700 via-indigo-700 to-blue-900 rounded-2xl p-6 sm:p-8 text-white shadow-lg">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/30 text-blue-100 text-xs font-semibold uppercase tracking-wider mb-3">
                <Landmark className="w-3.5 h-3.5" /> Serverless Edge Return Engine
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
                Bank-to-GST Auto Return (Smart Filing)
              </h1>
              <p className="mt-2 text-blue-100 text-sm sm:text-base max-w-2xl leading-relaxed">
                Upload bank statements (Axis, HDFC, SBI, ICICI, etc.). The AI engine separates customer sales, detects 18% Input Tax Credit (ITC) from Facebook ads/tools/bills, and generates official GST Portal GSTR-1 & GSTR-3B in seconds.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button
                variant="outline"
                onClick={handleLoadSample}
                className="bg-white/10 hover:bg-white/20 text-white border-white/20 text-xs sm:text-sm font-medium"
              >
                <FileSpreadsheet className="w-4 h-4 mr-2" />
                Load Sample Axis Statement
              </Button>
            </div>
          </div>

          {/* Quick Settings Bar */}
          <div className="mt-6 pt-6 border-t border-blue-500/30 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
            <div>
              <label className="text-blue-200 block mb-1">Company GSTIN</label>
              <input
                type="text"
                value={gstin}
                onChange={(e) => setGstin(e.target.value.toUpperCase())}
                className="w-full bg-blue-950/60 border border-blue-400/30 rounded-lg px-3 py-1.5 text-white font-mono focus:outline-none focus:ring-1 focus:ring-blue-300"
              />
            </div>
            <div>
              <label className="text-blue-200 block mb-1">Return Period</label>
              <select
                value={returnPeriod}
                onChange={(e) => setReturnPeriod(e.target.value)}
                className="w-full bg-blue-950/60 border border-blue-400/30 rounded-lg px-3 py-1.5 text-white focus:outline-none focus:ring-1 focus:ring-blue-300"
              >
                <option value="112026">November 2026 (Due Dec 11)</option>
                <option value="122026">December 2026 (Due Jan 11)</option>
                <option value="102026">October 2026</option>
              </select>
            </div>
            <div className="sm:col-span-2 flex items-center justify-between bg-blue-950/40 border border-blue-400/30 rounded-lg px-4 py-2">
              <div>
                <span className="text-white font-medium block">Filter Registration Effective Date</span>
                <span className="text-blue-200 text-[11px]">Calculate GST only from registration date (17 Nov 2026)</span>
              </div>
              <input
                type="checkbox"
                checked={filterRegistrationDate}
                onChange={(e) => {
                  setFilterRegistrationDate(e.target.checked)
                  if (csvContent) analyzeCsv(csvContent)
                }}
                className="w-5 h-5 accent-blue-400 rounded cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* Upload Zone */}
        {!result && (
          <div className="bg-white border-2 border-dashed border-gray-300 hover:border-blue-500 rounded-2xl p-10 text-center transition-all">
            <div className="mx-auto w-14 h-14 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600 mb-4">
              <UploadCloud className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900">Upload Bank Statement CSV</h3>
            <p className="text-sm text-gray-500 mt-1 max-w-md mx-auto">
              Export CSV or Excel statement from your Netbanking (Axis, HDFC, ICICI, SBI) and drop it here.
            </p>
            <div className="mt-5 flex justify-center gap-4">
              <label className="cursor-pointer">
                <input
                  type="file"
                  accept=".csv,.txt"
                  className="hidden"
                  onChange={handleFileUpload}
                />
                <span className="inline-flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium shadow-sm transition">
                  Choose CSV File
                </span>
              </label>
              <Button variant="outline" onClick={handleLoadSample}>
                Test with Nov 2026 Axis Bank
              </Button>
            </div>
          </div>
        )}

        {/* Loading Indicator */}
        {loading && (
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-6 text-center text-blue-700 font-medium flex items-center justify-center gap-3">
            <RefreshCw className="w-5 h-5 animate-spin" />
            Parsing transactions with Hono Cloudflare Edge Engine...
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-sm text-red-700 flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-red-500 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Active Analysis Dashboard */}
        {result && activeData && (
          <div className="space-y-6">
            {/* Top Stat Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Card 1: Taxable Turnover */}
              <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-xs">
                <div className="flex items-center justify-between text-gray-500 text-xs font-semibold uppercase">
                  <span>Taxable Sales Turnover</span>
                  <TrendingUp className="w-4 h-4 text-blue-600" />
                </div>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="text-2xl font-bold text-gray-900">
                    ₹{activeData.summary.taxableTurnover.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                  </span>
                  {activeData.summary.isNil && (
                    <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-emerald-100 text-emerald-800">
                      NIL
                    </span>
                  )}
                </div>
                <p className="mt-1 text-xs text-gray-500">
                  {filterRegistrationDate ? "From 17 Nov - 30 Nov 2026" : "Full Month (1 Nov - 27 Nov)"}
                </p>
              </div>

              {/* Card 2: Output GST Liability */}
              <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-xs">
                <div className="flex items-center justify-between text-gray-500 text-xs font-semibold uppercase">
                  <span>Output GST Liability (18%)</span>
                  <CreditCard className="w-4 h-4 text-purple-600" />
                </div>
                <div className="mt-2 text-2xl font-bold text-gray-900">
                  ₹{activeData.summary.outputGst.total.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                </div>
                <p className="mt-1 text-xs text-gray-500">
                  CGST: ₹{activeData.summary.outputGst.cgst} | SGST: ₹{activeData.summary.outputGst.sgst}
                </p>
              </div>

              {/* Card 3: Eligible ITC (Bachat) */}
              <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-xs">
                <div className="flex items-center justify-between text-gray-500 text-xs font-semibold uppercase">
                  <span>Available ITC (Input Credit)</span>
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                </div>
                <div className="mt-2 text-2xl font-bold text-emerald-600">
                  ₹{activeData.summary.inputGstClaimable.total.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                </div>
                <p className="mt-1 text-xs text-gray-500">
                  From Ads, Cloudflare, Courier, Bank GST
                </p>
              </div>

              {/* Card 4: Net Tax Payable */}
              <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-xs">
                <div className="flex items-center justify-between text-gray-500 text-xs font-semibold uppercase">
                  <span>Net Tax Payable in Cash</span>
                  <Landmark className="w-4 h-4 text-amber-600" />
                </div>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className={`text-2xl font-bold ${activeData.summary.netTaxPayable === 0 ? "text-emerald-600" : "text-gray-900"}`}>
                    ₹{activeData.summary.netTaxPayable.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                  </span>
                  {activeData.summary.netTaxPayable === 0 && (
                    <span className="px-2 py-0.5 text-xs font-bold rounded-full bg-emerald-100 text-emerald-800">
                      ₹0 TO PAY
                    </span>
                  )}
                </div>
                <p className="mt-1 text-xs text-gray-500">
                  After setting off eligible Input Tax Credit
                </p>
              </div>
            </div>

            {result.warnings?.length ? (
              <div role="alert" className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-amber-950">
                <h3 className="font-semibold text-sm">Important — this analysis is not filing-ready</h3>
                <ul className="mt-2 list-disc pl-5 space-y-1 text-xs leading-relaxed">
                  {result.warnings.map((warning) => <li key={warning}>{warning}</li>)}
                </ul>
              </div>
            ) : null}

            {/* Action Bar & Return Status Banner */}
            <div className={`p-4 rounded-xl border flex flex-col md:flex-row items-center justify-between gap-4 ${
              activeData.summary.isNil
                ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                : "bg-blue-50 border-blue-200 text-blue-900"
            }`}>
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-lg ${
                  activeData.summary.isNil ? "bg-emerald-600 text-white" : "bg-blue-600 text-white"
                }`}>
                  {activeData.summary.isNil ? "✓" : "!"}
                </div>
                <div>
                  <h4 className="font-bold text-base">
                    "Indicative GST Summary — Review Required"
                  </h4>
                  <p className="text-xs opacity-90">
                    "Bank-statement classification is only an estimate. This screen does not determine whether a Nil or regular GST return is legally due."
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <Button onClick={downloadGstr1Json} className="bg-blue-700 hover:bg-blue-800 text-white text-xs sm:text-sm">
                  <Download className="w-4 h-4 mr-1.5" />
                  Download Draft JSON
                </Button>
                <Button
                  variant="outline"
                  onClick={handleSaveToD1}
                  className={`text-xs sm:text-sm ${savedToD1 ? "bg-emerald-100 text-emerald-800 border-emerald-300" : ""}`}
                >
                  <Cloud className="w-4 h-4 mr-1.5" />
                  {savedToD1 ? "Saved in Cloudflare D1!" : "Save to Cloudflare D1"}
                </Button>
              </div>
            </div>

            {/* Tabs Navigation */}
            <div className="border-b border-gray-200">
              <nav className="flex space-x-6 text-sm font-medium">
                <button
                  onClick={() => setActiveTab("summary")}
                  className={`pb-3 border-b-2 transition ${
                    activeTab === "summary"
                      ? "border-blue-600 text-blue-600 font-semibold"
                      : "border-transparent text-gray-500 hover:text-gray-700"
                  }`}
                >
                  Summary Overview
                </button>
                <button
                  onClick={() => setActiveTab("gstr1")}
                  className={`pb-3 border-b-2 transition ${
                    activeTab === "gstr1"
                      ? "border-blue-600 text-blue-600 font-semibold"
                      : "border-transparent text-gray-500 hover:text-gray-700"
                  }`}
                >
                  GSTR-1 Estimate (Not for filing)
                </button>
                <button
                  onClick={() => setActiveTab("gstr3b")}
                  className={`pb-3 border-b-2 transition ${
                    activeTab === "gstr3b"
                      ? "border-blue-600 text-blue-600 font-semibold"
                      : "border-transparent text-gray-500 hover:text-gray-700"
                  }`}
                >
                  GSTR-3B (Tax & ITC Computation)
                </button>
                <button
                  onClick={() => setActiveTab("transactions")}
                  className={`pb-3 border-b-2 transition ${
                    activeTab === "transactions"
                      ? "border-blue-600 text-blue-600 font-semibold"
                      : "border-transparent text-gray-500 hover:text-gray-700"
                  }`}
                >
                  Transaction Audit ({activeData.transactions.length})
                </button>
              </nav>
            </div>

            {/* Tab 1: Summary Overview */}
            {activeTab === "summary" && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Statement Metadata */}
                <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-xs space-y-4">
                  <h3 className="font-bold text-gray-900 text-base flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-blue-600" /> Bank Statement Metadata
                  </h3>
                  <div className="divide-y divide-gray-100 text-sm">
                    <div className="py-2.5 flex justify-between">
                      <span className="text-gray-500">Bank Name</span>
                      <span className="font-semibold text-gray-900">{result.fullStatement.metadata.bankName}</span>
                    </div>
                    <div className="py-2.5 flex justify-between">
                      <span className="text-gray-500">Account Number</span>
                      <span className="font-mono text-gray-900">{result.fullStatement.metadata.accountNumber || "925020038643888"}</span>
                    </div>
                    <div className="py-2.5 flex justify-between">
                      <span className="text-gray-500">Statement Period</span>
                      <span className="font-medium text-gray-900">
                        {result.fullStatement.metadata.periodFrom || "01/11/2026"} to {result.fullStatement.metadata.periodTo || "27/11/2026"}
                      </span>
                    </div>
                    <div className="py-2.5 flex justify-between">
                      <span className="text-gray-500">Total Credits (Statement)</span>
                      <span className="font-semibold text-emerald-600">₹{result.fullStatement.summary.totalCredits.toLocaleString("en-IN")}</span>
                    </div>
                    <div className="py-2.5 flex justify-between">
                      <span className="text-gray-500">Total Debits (Statement)</span>
                      <span className="font-semibold text-red-600">₹{result.fullStatement.summary.totalDebits.toLocaleString("en-IN")}</span>
                    </div>
                    <div className="py-2.5 flex justify-between">
                      <span className="text-gray-500">Closing Balance</span>
                      <span className="font-bold text-gray-900">₹{result.fullStatement.metadata.closingBalance?.toLocaleString("en-IN") || "804.47"}</span>
                    </div>
                  </div>
                </div>

                {/* Return Filing Recommendation */}
                <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-xs space-y-4">
                  <h3 className="font-bold text-gray-900 text-base flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" /> Statutory Filing Instructions
                  </h3>
                  <div className="space-y-3 text-sm text-gray-600">
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <div className="font-semibold text-gray-900">GSTR-1 Due Date: 11 December 2026</div>
                      <p className="text-xs text-gray-500 mt-0.5">
                        {activeData.summary.isNil
                          ? "Tick 'File Nil GSTR-1' on GST Portal and verify via OTP (EVC)."
                          : "Upload the generated JSON file on GST Portal offline utility."}
                      </p>
                    </div>
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <div className="font-semibold text-gray-900">GSTR-3B Due Date: 20 December 2026</div>
                      <p className="text-xs text-gray-500 mt-0.5">
                        {activeData.summary.isNil
                          ? "Select 'Do you want to file Nil return? YES' and submit with OTP."
                          : `Pay net tax of ₹${activeData.summary.netTaxPayable} via Netbanking/UPI.`}
                      </p>
                    </div>
                    <div className="p-3 bg-blue-50 border border-blue-100 rounded-lg text-blue-900 text-xs">
                      <strong>Pro-tip:</strong> Filing on time avoids the mandatory late penalty of ₹20/day (CGST ₹10 + SGST ₹10) under Section 47.
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Tab 2: GSTR-1 JSON Payload */}
            {activeTab === "gstr1" && (
              <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-xs space-y-4">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div>
                    <h3 className="font-bold text-gray-900 text-base">Official GSTN GSTR-1 JSON Payload</h3>
                    <p className="text-xs text-gray-500 mt-0.5">
                      This JSON matches the exact GSTN schema required by <code className="bg-gray-100 px-1 py-0.5 rounded text-gray-800">return.gst.gov.in</code> for offline utility upload.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm" onClick={copyGstr1Payload}>
                      {copied ? <Check className="w-3.5 h-3.5 mr-1 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 mr-1" />}
                      {copied ? "Copied!" : "Copy JSON"}
                    </Button>
                    <Button size="sm" onClick={downloadGstr1Json} className="bg-blue-600 hover:bg-blue-700 text-white">
                      <Download className="w-3.5 h-3.5 mr-1" /> Download .json
                    </Button>
                  </div>
                </div>

                <div className="bg-gray-950 text-gray-100 font-mono text-xs p-4 rounded-xl max-h-96 overflow-auto">
                  <pre>{JSON.stringify(result.gstr1Payload, null, 2)}</pre>
                </div>
              </div>
            )}

            {/* Tab 3: GSTR-3B Summary */}
            {activeTab === "gstr3b" && (
              <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-xs space-y-6">
                <div>
                  <h3 className="font-bold text-gray-900 text-base">GSTR-3B Form Box-by-Box Breakdown</h3>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Enter these exact figures in your GST portal dashboard under Table 3.1, Table 4, and Table 6.
                  </p>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm border-collapse">
                    <thead>
                      <tr className="bg-gray-50 text-gray-700 text-xs uppercase font-semibold border-b border-gray-200">
                        <th className="py-3 px-4">Table / Section</th>
                        <th className="py-3 px-4">Description</th>
                        <th className="py-3 px-4 text-right">Taxable Value (₹)</th>
                        <th className="py-3 px-4 text-right">IGST (₹)</th>
                        <th className="py-3 px-4 text-right">CGST (₹)</th>
                        <th className="py-3 px-4 text-right">SGST (₹)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 text-gray-800">
                      <tr>
                        <td className="py-3 px-4 font-mono font-medium">3.1 (a)</td>
                        <td className="py-3 px-4 font-medium">Outward taxable supplies (other than zero rated/nil/exempt)</td>
                        <td className="py-3 px-4 text-right font-mono">{activeData.summary.taxableTurnover.toFixed(2)}</td>
                        <td className="py-3 px-4 text-right font-mono">{activeData.summary.outputGst.igst.toFixed(2)}</td>
                        <td className="py-3 px-4 text-right font-mono">{activeData.summary.outputGst.cgst.toFixed(2)}</td>
                        <td className="py-3 px-4 text-right font-mono">{activeData.summary.outputGst.sgst.toFixed(2)}</td>
                      </tr>
                      <tr className="bg-emerald-50/50">
                        <td className="py-3 px-4 font-mono font-medium text-emerald-800">4 (A) (5)</td>
                        <td className="py-3 px-4 font-medium text-emerald-800">All other ITC (Input Tax Credit on Expenses)</td>
                        <td className="py-3 px-4 text-right font-mono text-emerald-800">{activeData.summary.itcExpenses.toFixed(2)}</td>
                        <td className="py-3 px-4 text-right font-mono text-emerald-800">{activeData.summary.inputGstClaimable.igst.toFixed(2)}</td>
                        <td className="py-3 px-4 text-right font-mono text-emerald-800">{activeData.summary.inputGstClaimable.cgst.toFixed(2)}</td>
                        <td className="py-3 px-4 text-right font-mono text-emerald-800">{activeData.summary.inputGstClaimable.sgst.toFixed(2)}</td>
                      </tr>
                      <tr className="font-bold bg-gray-50">
                        <td className="py-3 px-4 font-mono">6.1</td>
                        <td className="py-3 px-4">Payment of Tax (Net Cash Liability to Pay)</td>
                        <td className="py-3 px-4 text-right font-mono">-</td>
                        <td className="py-3 px-4 text-right font-mono">0.00</td>
                        <td className="py-3 px-4 text-right font-mono">{Math.max(0, (activeData.summary.outputGst.cgst - activeData.summary.inputGstClaimable.cgst)).toFixed(2)}</td>
                        <td className="py-3 px-4 text-right font-mono">{Math.max(0, (activeData.summary.outputGst.sgst - activeData.summary.inputGstClaimable.sgst)).toFixed(2)}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Tab 4: Transaction Audit */}
            {activeTab === "transactions" && (
              <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-xs space-y-4">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div>
                    <h3 className="font-bold text-gray-900 text-base">Classified Bank Transactions</h3>
                    <p className="text-xs text-gray-500 mt-0.5">
                      Review all parsed entries. AI categorizes customer payments, eligible ITC expenses, salaries, and transfers.
                    </p>
                  </div>
                  <input
                    type="text"
                    placeholder="Search particulars or ref..."
                    value={searchTx}
                    onChange={(e) => setSearchTx(e.target.value)}
                    className="border border-gray-300 rounded-lg px-3 py-1.5 text-xs w-full sm:w-64 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>

                <div className="overflow-x-auto max-h-[500px]">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead className="sticky top-0 bg-gray-50 text-gray-600 uppercase font-semibold border-b border-gray-200">
                      <tr>
                        <th className="py-2.5 px-3">Date</th>
                        <th className="py-2.5 px-3">Particulars / Narration</th>
                        <th className="py-2.5 px-3">Type</th>
                        <th className="py-2.5 px-3 text-right">Amount (₹)</th>
                        <th className="py-2.5 px-3">Category</th>
                        <th className="py-2.5 px-3 text-center">ITC?</th>
                        <th className="py-2.5 px-3 text-right">Est. Tax (₹)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 text-gray-800">
                      {activeData.transactions
                        .filter(t => !searchTx || t.particulars.toLowerCase().includes(searchTx.toLowerCase()))
                        .map((t) => (
                          <tr key={t.id} className="hover:bg-gray-50/80">
                            <td className="py-2.5 px-3 font-mono whitespace-nowrap text-gray-600">{t.date}</td>
                            <td className="py-2.5 px-3 max-w-xs truncate" title={t.particulars}>{t.particulars}</td>
                            <td className="py-2.5 px-3">
                              <span className={`px-2 py-0.5 rounded font-bold text-[10px] ${
                                t.type === 'CR' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                              }`}>
                                {t.type}
                              </span>
                            </td>
                            <td className="py-2.5 px-3 text-right font-mono font-medium">
                              ₹{t.amount.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                            </td>
                            <td className="py-2.5 px-3">
                              <span className={`px-2 py-0.5 rounded text-[10px] font-medium ${
                                t.category.startsWith('SALES') ? 'bg-blue-100 text-blue-800' :
                                t.category === 'EXPENSE_ITC' ? 'bg-purple-100 text-purple-800' :
                                t.category === 'EXPENSE_NO_ITC' ? 'bg-gray-100 text-gray-700' :
                                t.category === 'SALARY' ? 'bg-amber-100 text-amber-800' :
                                'bg-gray-100 text-gray-600'
                              }`}>
                                {t.category}
                              </span>
                            </td>
                            <td className="py-2.5 px-3 text-center">
                              {t.itcEligible ? (
                                <span className="text-emerald-600 font-bold">✓ 18%</span>
                              ) : (
                                <span className="text-gray-400">-</span>
                              )}
                            </td>
                            <td className="py-2.5 px-3 text-right font-mono text-gray-600">
                              {t.cgst + t.sgst + t.igst > 0 ? `₹${(t.cgst + t.sgst + t.igst).toFixed(2)}` : "-"}
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </AppLayout>
  )
}
