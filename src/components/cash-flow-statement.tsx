"use client"

import React, { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { 
  FileText, 
  Download, 
  Printer, 
  Calendar,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Activity,
  ArrowUpRight,
  ArrowDownRight,
  Minus
} from "lucide-react"
import { format, subMonths, startOfMonth, endOfMonth } from "date-fns"

interface JournalEntry {
  id: string
  description?: string
  amount: number
  date: string
  debitAccountId: string
  creditAccountId: string
  debitAccount: {
    id: string
    code: string
    name: string
    type: string
  }
  creditAccount: {
    id: string
    code: string
    name: string
    type: string
  }
}

interface CashFlowStatementProps {
  userId: string
}

interface CashFlowData {
  operatingActivities: {
    inflows: number
    outflows: number
    net: number
    entries: JournalEntry[]
  }
  investingActivities: {
    inflows: number
    outflows: number
    net: number
    entries: JournalEntry[]
  }
  financingActivities: {
    inflows: number
    outflows: number
    net: number
    entries: JournalEntry[]
  }
  netIncrease: number
  beginningBalance: number
  endingBalance: number
}

export function CashFlowStatement({ userId }: CashFlowStatementProps) {
  const [journalEntries, setJournalEntries] = useState<JournalEntry[]>([])
  const [accounts, setAccounts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [startDate, setStartDate] = useState(format(startOfMonth(subMonths(new Date(), 1)), 'yyyy-MM-dd'))
  const [endDate, setEndDate] = useState(format(endOfMonth(subMonths(new Date(), 1)), 'yyyy-MM-dd'))
  const [cashFlowData, setCashFlowData] = useState<CashFlowData | null>(null)
  const [periodType, setPeriodType] = useState<"monthly" | "quarterly" | "yearly">("monthly")

  useEffect(() => {
    fetchData()
  }, [userId, startDate, endDate])

  const fetchData = async () => {
    try {
      const [entriesResponse, accountsResponse] = await Promise.all([
        fetch(`/api/journal-entries?userId=${userId}&startDate=${startDate}&endDate=${endDate}`),
        fetch(`/api/accounts?userId=${userId}`)
      ])

      if (entriesResponse.ok && accountsResponse.ok) {
        const entriesData = await entriesResponse.json()
        const accountsData = await accountsResponse.json()
        
        setJournalEntries(entriesData)
        setAccounts(accountsData)
        calculateCashFlow(entriesData, accountsData)
      }
    } catch (error) {
      console.error("Error fetching data:", error)
    } finally {
      setLoading(false)
    }
  }

  const calculateCashFlow = (entries: JournalEntry[], accountsList: any[]) => {
    // Cash and cash equivalent accounts
    const cashAccounts = accountsList.filter(acc => 
      acc.type === 'ASSET' && (
        acc.name.toLowerCase().includes('kas') ||
        acc.name.toLowerCase().includes('cash') ||
        acc.name.toLowerCase().includes('bank') ||
        acc.code.startsWith('1')
      )
    ).map(acc => acc.id)

    const categorizeEntry = (entry: JournalEntry): 'operating' | 'investing' | 'financing' => {
      const isCashTransaction = cashAccounts.includes(entry.debitAccountId) || 
                              cashAccounts.includes(entry.creditAccountId)
      
      if (!isCashTransaction) return 'operating'

      // Operating activities: day-to-day business operations
      if (
        entry.debitAccount.type === 'REVENUE' ||
        entry.creditAccount.type === 'REVENUE' ||
        entry.debitAccount.type === 'EXPENSE' ||
        entry.creditAccount.type === 'EXPENSE' ||
        entry.debitAccount.type === 'TAX' ||
        entry.creditAccount.type === 'TAX'
      ) {
        return 'operating'
      }

      // Investing activities: purchase/sale of long-term assets
      if (
        entry.debitAccount.name.toLowerCase().includes('tanah') ||
        entry.creditAccount.name.toLowerCase().includes('tanah') ||
        entry.debitAccount.name.toLowerCase().includes('bangunan') ||
        entry.creditAccount.name.toLowerCase().includes('bangunan') ||
        entry.debitAccount.name.toLowerCase().includes('kendaraan') ||
        entry.creditAccount.name.toLowerCase().includes('kendaraan') ||
        entry.debitAccount.name.toLowerCase().includes('peralatan') ||
        entry.creditAccount.name.toLowerCase().includes('peralatan') ||
        entry.debitAccount.code.startsWith('15') ||
        entry.creditAccount.code.startsWith('15')
      ) {
        return 'investing'
      }

      // Financing activities: changes in equity and debt
      if (
        entry.debitAccount.type === 'EQUITY' ||
        entry.creditAccount.type === 'EQUITY' ||
        entry.debitAccount.name.toLowerCase().includes('pinjaman') ||
        entry.creditAccount.name.toLowerCase().includes('pinjaman') ||
        entry.debitAccount.name.toLowerCase().includes('utang') ||
        entry.creditAccount.name.toLowerCase().includes('utang') ||
        entry.debitAccount.code.startsWith('2') ||
        entry.creditAccount.code.startsWith('3')
      ) {
        return 'financing'
      }

      return 'operating'
    }

    const operating = { inflows: 0, outflows: 0, net: 0, entries: [] as JournalEntry[] }
    const investing = { inflows: 0, outflows: 0, net: 0, entries: [] as JournalEntry[] }
    const financing = { inflows: 0, outflows: 0, net: 0, entries: [] as JournalEntry[] }

    entries.forEach(entry => {
      const category = categorizeEntry(entry)
      const cashInflow = cashAccounts.includes(entry.debitAccountId) ? entry.amount : 0
      const cashOutflow = cashAccounts.includes(entry.creditAccountId) ? entry.amount : 0

      const data = { inflows: cashInflow, outflows: cashOutflow, net: cashInflow - cashOutflow }

      switch (category) {
        case 'operating':
          operating.inflows += cashInflow
          operating.outflows += cashOutflow
          operating.net += cashInflow - cashOutflow
          operating.entries.push(entry)
          break
        case 'investing':
          investing.inflows += cashInflow
          investing.outflows += cashOutflow
          investing.net += cashInflow - cashOutflow
          investing.entries.push(entry)
          break
        case 'financing':
          financing.inflows += cashInflow
          financing.outflows += cashOutflow
          financing.net += cashInflow - cashOutflow
          financing.entries.push(entry)
          break
      }
    })

    // Calculate beginning and ending cash balances
    const beginningCashBalance = cashAccounts.reduce((sum, accountId) => {
      const account = accountsList.find(acc => acc.id === accountId)
      return sum + (account?.balance || 0)
    }, 0) - (operating.net + investing.net + financing.net)

    const endingCashBalance = beginningCashBalance + operating.net + investing.net + financing.net

    setCashFlowData({
      operatingActivities: operating,
      investingActivities: investing,
      financingActivities: financing,
      netIncrease: operating.net + investing.net + financing.net,
      beginningBalance: beginningCashBalance,
      endingBalance: endingCashBalance
    })
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount)
  }

  const formatDate = (dateString: string) => {
    return format(new Date(dateString), "dd MMMM yyyy")
  }

  const handlePeriodChange = (type: "monthly" | "quarterly" | "yearly") => {
    setPeriodType(type)
    const now = new Date()
    
    switch (type) {
      case "monthly":
        setStartDate(format(startOfMonth(subMonths(now, 1)), 'yyyy-MM-dd'))
        setEndDate(format(endOfMonth(subMonths(now, 1)), 'yyyy-MM-dd'))
        break
      case "quarterly":
        const quarterStart = new Date(now.getFullYear(), Math.floor(now.getMonth() / 3) * 3 - 3, 1)
        const quarterEnd = new Date(now.getFullYear(), Math.floor(now.getMonth() / 3) * 3, 0)
        setStartDate(format(quarterStart, 'yyyy-MM-dd'))
        setEndDate(format(quarterEnd, 'yyyy-MM-dd'))
        break
      case "yearly":
        const yearStart = new Date(now.getFullYear() - 1, 0, 1)
        const yearEnd = new Date(now.getFullYear() - 1, 11, 31)
        setStartDate(format(yearStart, 'yyyy-MM-dd'))
        setEndDate(format(yearEnd, 'yyyy-MM-dd'))
        break
    }
  }

  const handlePrint = () => {
    window.print()
  }

  const handleExport = () => {
    const content = document.getElementById("cash-flow-content")
    if (content) {
      const printWindow = window.open("", "_blank")
      if (printWindow) {
        printWindow.document.write(`
          <!DOCTYPE html>
          <html>
            <head>
              <title>Laporan Arus Kas</title>
              <style>
                body { font-family: Arial, sans-serif; margin: 20px; }
                .header { text-align: center; margin-bottom: 30px; }
                .section { margin-bottom: 30px; }
                .entry-row { display: flex; justify-content: space-between; margin: 5px 0; }
                .total-row { font-weight: bold; border-top: 2px solid #000; padding-top: 10px; margin-top: 10px; }
                .subtotal-row { font-weight: bold; border-top: 1px solid #666; padding-top: 5px; margin-top: 5px; }
                .title { font-size: 24px; font-weight: bold; margin-bottom: 10px; }
                .subtitle { font-size: 18px; margin-bottom: 20px; }
                .positive { color: #059669; }
                .negative { color: #dc2626; }
                @media print {
                  .no-print { display: none; }
                }
              </style>
            </head>
            <body>
              ${content.innerHTML}
            </body>
          </html>
        `)
        printWindow.document.close()
        printWindow.print()
      }
    }
  }

  const renderCashFlowSection = (title: string, data: any, icon: React.ReactNode, color: string) => (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        {icon}
        <h3 className={`text-lg font-semibold ${color}`}>{title}</h3>
      </div>
      <div className="space-y-2">
        {data.entries.slice(0, 5).map((entry: JournalEntry) => (
          <div key={entry.id} className="flex justify-between items-center py-2 text-sm">
            <div className="flex-1">
              <span className="font-medium">{entry.description || 'Transaksi tanpa deskripsi'}</span>
              <div className="text-xs text-muted-foreground">
                {entry.debitAccount.name} → {entry.creditAccount.name}
              </div>
            </div>
            <div className="text-right">
              {cashAccounts.includes(entry.debitAccountId) && (
                <div className="text-green-600 font-medium">
                  +{formatCurrency(entry.amount)}
                </div>
              )}
              {cashAccounts.includes(entry.creditAccountId) && (
                <div className="text-red-600 font-medium">
                  -{formatCurrency(entry.amount)}
                </div>
              )}
            </div>
          </div>
        ))}
        {data.entries.length > 5 && (
          <div className="text-center text-sm text-muted-foreground">
            +{data.entries.length - 5} transaksi lainnya
          </div>
        )}
      </div>
      <div className="grid grid-cols-3 gap-4 pt-2 border-t">
        <div className="text-center">
          <div className="text-sm text-muted-foreground">Masuk</div>
          <div className="font-semibold text-green-600">{formatCurrency(data.inflows)}</div>
        </div>
        <div className="text-center">
          <div className="text-sm text-muted-foreground">Keluar</div>
          <div className="font-semibold text-red-600">{formatCurrency(data.outflows)}</div>
        </div>
        <div className="text-center">
          <div className="text-sm text-muted-foreground">Netto</div>
          <div className={`font-bold ${data.net >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            {formatCurrency(data.net)}
          </div>
        </div>
      </div>
    </div>
  )

  const cashAccounts = accounts
    .filter(acc => acc.type === 'ASSET' && (
      acc.name.toLowerCase().includes('kas') ||
      acc.name.toLowerCase().includes('cash') ||
      acc.name.toLowerCase().includes('bank') ||
      acc.code.startsWith('1')
    ))
    .map(acc => acc.id)

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p>Memuat data arus kas...</p>
        </div>
      </div>
    )
  }

  if (!cashFlowData) {
    return (
      <div className="text-center py-8">
        <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
        <p className="text-muted-foreground">Tidak ada data untuk ditampilkan</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h2 className="text-3xl font-bold flex items-center gap-2">
            <Activity className="h-8 w-8" />
            Laporan Arus Kas
          </h2>
          <p className="text-muted-foreground mt-2">
            Laporan aliran kas masuk dan keluar selama periode tertentu
          </p>
        </div>
        <div className="flex gap-2 no-print">
          <Button variant="outline" onClick={handlePrint}>
            <Printer className="w-4 h-4 mr-2" />
            Print
          </Button>
          <Button variant="outline" onClick={handleExport}>
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Periode Laporan
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>Tipe Periode</Label>
              <Select value={periodType} onValueChange={handlePeriodChange}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="monthly">Bulanan</SelectItem>
                  <SelectItem value="quarterly">Kuartalan</SelectItem>
                  <SelectItem value="yearly">Tahunan</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="startDate">Tanggal Mulai</Label>
              <Input
                id="startDate"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="endDate">Tanggal Selesai</Label>
              <Input
                id="endDate"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Cash Flow Content */}
      <div id="cash-flow-content">
        <Card>
          <CardHeader>
            <div className="text-center">
              <CardTitle className="text-2xl">LAPORAN ARUS KAS</CardTitle>
              <CardDescription>
                Metode Langsung - Periode {formatDate(startDate)} - {formatDate(endDate)}
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {/* Operating Activities */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-blue-600">
                    <TrendingUp className="h-5 w-5" />
                    Aktivitas Operasi
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {renderCashFlowSection(
                    "Aktivitas Operasi", 
                    cashFlowData.operatingActivities, 
                    <TrendingUp className="h-4 w-4" />, 
                    "text-blue-600"
                  )}
                </CardContent>
              </Card>

              {/* Investing Activities */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-green-600">
                    <ArrowUpRight className="h-5 w-5" />
                    Aktivitas Investasi
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {renderCashFlowSection(
                    "Aktivitas Investasi", 
                    cashFlowData.investingActivities, 
                    <ArrowUpRight className="h-4 w-4" />, 
                    "text-green-600"
                  )}
                </CardContent>
              </Card>

              {/* Financing Activities */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-purple-600">
                    <ArrowDownRight className="h-5 w-5" />
                    Aktivitas Pendanaan
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {renderCashFlowSection(
                    "Aktivitas Pendanaan", 
                    cashFlowData.financingActivities, 
                    <ArrowDownRight className="h-4 w-4" />, 
                    "text-purple-600"
                  )}
                </CardContent>
              </Card>

              {/* Net Increase and Cash Balance */}
              <div className="space-y-4">
                <Card>
                  <CardContent className="pt-6">
                    <div className="flex justify-between items-center">
                      <span className="text-lg font-semibold">Kenaikan/Penurunan Bersih Kas</span>
                      <span className={`text-xl font-bold ${cashFlowData.netIncrease >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {formatCurrency(cashFlowData.netIncrease)}
                      </span>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="pt-6">
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span>Saldo Kas Awal</span>
                        <span className="font-medium">{formatCurrency(cashFlowData.beginningBalance)}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span>Kenaikan/Penurunan Bersih Kas</span>
                        <span className={`font-medium ${cashFlowData.netIncrease >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {formatCurrency(cashFlowData.netIncrease)}
                        </span>
                      </div>
                      <Separator />
                      <div className="flex justify-between items-center">
                        <span className="text-lg font-bold">Saldo Kas Akhir</span>
                        <span className={`text-xl font-bold ${cashFlowData.endingBalance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {formatCurrency(cashFlowData.endingBalance)}
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Summary Cards */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm">Arus Kas Operasi</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className={`text-xl font-bold ${cashFlowData.operatingActivities.net >= 0 ? 'text-blue-600' : 'text-red-600'}`}>
                      {formatCurrency(cashFlowData.operatingActivities.net)}
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm">Arus Kas Investasi</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className={`text-xl font-bold ${cashFlowData.investingActivities.net >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {formatCurrency(cashFlowData.investingActivities.net)}
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm">Arus Kas Pendanaan</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className={`text-xl font-bold ${cashFlowData.financingActivities.net >= 0 ? 'text-purple-600' : 'text-red-600'}`}>
                      {formatCurrency(cashFlowData.financingActivities.net)}
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm">Total Arus Kas</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className={`text-xl font-bold ${cashFlowData.netIncrease >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {formatCurrency(cashFlowData.netIncrease)}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}