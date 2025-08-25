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
  Calculator,
  Target,
  PieChart
} from "lucide-react"
import { format, subMonths, startOfMonth, endOfMonth } from "date-fns"

interface Account {
  id: string
  code: string
  name: string
  type: "ASSET" | "LIABILITY" | "EQUITY" | "REVENUE" | "EXPENSE" | "TAX"
  balance: number
  parentId?: string
  children?: Account[]
}

interface IncomeStatementProps {
  userId: string
}

interface IncomeStatementData {
  revenue: Account[]
  expenses: Account[]
  taxes: Account[]
  totalRevenue: number
  totalExpenses: number
  totalTaxes: number
  grossProfit: number
  operatingIncome: number
  netIncome: number
}

export function IncomeStatement({ userId }: IncomeStatementProps) {
  const [accounts, setAccounts] = useState<Account[]>([])
  const [loading, setLoading] = useState(true)
  const [startDate, setStartDate] = useState(format(startOfMonth(subMonths(new Date(), 1)), 'yyyy-MM-dd'))
  const [endDate, setEndDate] = useState(format(endOfMonth(subMonths(new Date(), 1)), 'yyyy-MM-dd'))
  const [incomeStatementData, setIncomeStatementData] = useState<IncomeStatementData | null>(null)
  const [periodType, setPeriodType] = useState<"monthly" | "quarterly" | "yearly">("monthly")

  useEffect(() => {
    fetchAccounts()
  }, [userId])

  useEffect(() => {
    if (accounts.length > 0) {
      calculateIncomeStatement()
    }
  }, [accounts, startDate, endDate])

  const fetchAccounts = async () => {
    try {
      const response = await fetch(`/api/accounts?userId=${userId}`)
      if (response.ok) {
        const data = await response.json()
        setAccounts(data)
      }
    } catch (error) {
      console.error("Error fetching accounts:", error)
    } finally {
      setLoading(false)
    }
  }

  const calculateIncomeStatement = () => {
    const revenue = accounts.filter(acc => acc.type === 'REVENUE')
    const expenses = accounts.filter(acc => acc.type === 'EXPENSE')
    const taxes = accounts.filter(acc => acc.type === 'TAX')

    const totalRevenue = revenue.reduce((sum, acc) => sum + Math.abs(acc.balance), 0)
    const totalExpenses = expenses.reduce((sum, acc) => sum + Math.abs(acc.balance), 0)
    const totalTaxes = taxes.reduce((sum, acc) => sum + Math.abs(acc.balance), 0)

    const grossProfit = totalRevenue - totalExpenses
    const operatingIncome = grossProfit
    const netIncome = operatingIncome - totalTaxes

    setIncomeStatementData({
      revenue,
      expenses,
      taxes,
      totalRevenue,
      totalExpenses,
      totalTaxes,
      grossProfit,
      operatingIncome,
      netIncome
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
    const content = document.getElementById("income-statement-content")
    if (content) {
      const printWindow = window.open("", "_blank")
      if (printWindow) {
        printWindow.document.write(`
          <!DOCTYPE html>
          <html>
            <head>
              <title>Laporan Laba Rugi</title>
              <style>
                body { font-family: Arial, sans-serif; margin: 20px; }
                .header { text-align: center; margin-bottom: 30px; }
                .section { margin-bottom: 30px; }
                .account-row { display: flex; justify-content: space-between; margin: 5px 0; }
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

  const renderRevenueSection = () => (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <TrendingUp className="h-5 w-5 text-green-600" />
        <h3 className="text-lg font-semibold text-green-600">PENDAPATAN</h3>
      </div>
      <div className="space-y-2">
        {incomeStatementData.revenue.map((account) => (
          <div key={account.id} className="flex justify-between items-center py-2">
            <div className="flex items-center gap-3">
              <span className="font-mono text-sm text-muted-foreground">{account.code}</span>
              <span>{account.name}</span>
            </div>
            <span className="font-medium text-green-600">{formatCurrency(Math.abs(account.balance))}</span>
          </div>
        ))}
      </div>
      <div className="flex justify-between items-center pt-2 border-t border-green-200">
        <span className="font-semibold">Total Pendapatan</span>
        <span className="font-bold text-green-600">{formatCurrency(incomeStatementData.totalRevenue)}</span>
      </div>
    </div>
  )

  const renderExpenseSection = () => (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <TrendingDown className="h-5 w-5 text-red-600" />
        <h3 className="text-lg font-semibold text-red-600">BEBAN USAHA</h3>
      </div>
      <div className="space-y-2">
        {incomeStatementData.expenses.map((account) => (
          <div key={account.id} className="flex justify-between items-center py-2">
            <div className="flex items-center gap-3">
              <span className="font-mono text-sm text-muted-foreground">{account.code}</span>
              <span>{account.name}</span>
            </div>
            <span className="font-medium text-red-600">{formatCurrency(Math.abs(account.balance))}</span>
          </div>
        ))}
      </div>
      <div className="flex justify-between items-center pt-2 border-t border-red-200">
        <span className="font-semibold">Total Beban</span>
        <span className="font-bold text-red-600">{formatCurrency(incomeStatementData.totalExpenses)}</span>
      </div>
    </div>
  )

  const renderTaxSection = () => (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Calculator className="h-5 w-5 text-purple-600" />
        <h3 className="text-lg font-semibold text-purple-600">PAJAK</h3>
      </div>
      <div className="space-y-2">
        {incomeStatementData.taxes.map((account) => (
          <div key={account.id} className="flex justify-between items-center py-2">
            <div className="flex items-center gap-3">
              <span className="font-mono text-sm text-muted-foreground">{account.code}</span>
              <span>{account.name}</span>
            </div>
            <span className="font-medium text-purple-600">{formatCurrency(Math.abs(account.balance))}</span>
          </div>
        ))}
      </div>
      <div className="flex justify-between items-center pt-2 border-t border-purple-200">
        <span className="font-semibold">Total Pajak</span>
        <span className="font-bold text-purple-600">{formatCurrency(incomeStatementData.totalTaxes)}</span>
      </div>
    </div>
  )

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p>Memuat data laba rugi...</p>
        </div>
      </div>
    )
  }

  if (!incomeStatementData) {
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
            <PieChart className="h-8 w-8" />
            Laporan Laba Rugi
          </h2>
          <p className="text-muted-foreground mt-2">
            Laporan kinerja keuangan perusahaan untuk periode tertentu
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

      {/* Income Statement Content */}
      <div id="income-statement-content">
        <Card>
          <CardHeader>
            <div className="text-center">
              <CardTitle className="text-2xl">LAPORAN LABA RUGI</CardTitle>
              <CardDescription>
                Periode {formatDate(startDate)} - {formatDate(endDate)}
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {/* Revenue Section */}
              <Card>
                <CardContent className="pt-6">
                  {renderRevenueSection()}
                </CardContent>
              </Card>

              {/* Expense Section */}
              <Card>
                <CardContent className="pt-6">
                  {renderExpenseSection()}
                </CardContent>
              </Card>

              {/* Gross Profit */}
              <Card>
                <CardContent className="pt-6">
                  <div className="flex justify-between items-center">
                    <span className="text-lg font-semibold">LABA KOTOR</span>
                    <span className={`text-xl font-bold ${incomeStatementData.grossProfit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {formatCurrency(incomeStatementData.grossProfit)}
                    </span>
                  </div>
                </CardContent>
              </Card>

              {/* Tax Section */}
              <Card>
                <CardContent className="pt-6">
                  {renderTaxSection()}
                </CardContent>
              </Card>

              {/* Net Income */}
              <Card className="border-2 border-primary">
                <CardContent className="pt-6">
                  <div className="flex justify-between items-center">
                    <span className="text-xl font-bold">LABA BERSIH</span>
                    <span className={`text-2xl font-bold ${incomeStatementData.netIncome >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {formatCurrency(incomeStatementData.netIncome)}
                    </span>
                  </div>
                </CardContent>
              </Card>

              {/* Summary */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm">Total Pendapatan</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-xl font-bold text-green-600">
                      {formatCurrency(incomeStatementData.totalRevenue)}
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm">Total Beban</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-xl font-bold text-red-600">
                      {formatCurrency(incomeStatementData.totalExpenses)}
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm">Total Pajak</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-xl font-bold text-purple-600">
                      {formatCurrency(incomeStatementData.totalTaxes)}
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm">Profit Margin</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className={`text-xl font-bold ${incomeStatementData.netIncome >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {incomeStatementData.totalRevenue > 0 
                        ? `${((incomeStatementData.netIncome / incomeStatementData.totalRevenue) * 100).toFixed(1)}%`
                        : '0%'
                      }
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