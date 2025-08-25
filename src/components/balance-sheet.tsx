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
  Building2,
  Shield,
  Scale
} from "lucide-react"
import { format } from "date-fns"

interface Account {
  id: string
  code: string
  name: string
  type: "ASSET" | "LIABILITY" | "EQUITY" | "REVENUE" | "EXPENSE" | "TAX"
  balance: number
  parentId?: string
  children?: Account[]
}

interface BalanceSheetProps {
  userId: string
}

interface BalanceSheetData {
  assets: Account[]
  liabilities: Account[]
  equity: Account[]
  totalAssets: number
  totalLiabilities: number
  totalEquity: number
}

export function BalanceSheet({ userId }: BalanceSheetProps) {
  const [accounts, setAccounts] = useState<Account[]>([])
  const [loading, setLoading] = useState(true)
  const [reportDate, setReportDate] = useState(format(new Date(), 'yyyy-MM-dd'))
  const [balanceSheetData, setBalanceSheetData] = useState<BalanceSheetData | null>(null)

  useEffect(() => {
    fetchAccounts()
  }, [userId])

  useEffect(() => {
    if (accounts.length > 0) {
      calculateBalanceSheet()
    }
  }, [accounts, reportDate])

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

  const calculateBalanceSheet = () => {
    const assets = accounts.filter(acc => acc.type === 'ASSET')
    const liabilities = accounts.filter(acc => acc.type === 'LIABILITY')
    const equity = accounts.filter(acc => acc.type === 'EQUITY')

    const totalAssets = assets.reduce((sum, acc) => sum + acc.balance, 0)
    const totalLiabilities = liabilities.reduce((sum, acc) => sum + acc.balance, 0)
    const totalEquity = equity.reduce((sum, acc) => sum + acc.balance, 0)

    setBalanceSheetData({
      assets,
      liabilities,
      equity,
      totalAssets,
      totalLiabilities,
      totalEquity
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

  const handlePrint = () => {
    window.print()
  }

  const handleExport = () => {
    // Simple export functionality
    const content = document.getElementById("balance-sheet-content")
    if (content) {
      const printWindow = window.open("", "_blank")
      if (printWindow) {
        printWindow.document.write(`
          <!DOCTYPE html>
          <html>
            <head>
              <title>Neraca Keuangan</title>
              <style>
                body { font-family: Arial, sans-serif; margin: 20px; }
                .header { text-align: center; margin-bottom: 30px; }
                .section { margin-bottom: 30px; }
                .account-row { display: flex; justify-content: space-between; margin: 5px 0; }
                .total-row { font-weight: bold; border-top: 2px solid #000; padding-top: 10px; margin-top: 10px; }
                .title { font-size: 24px; font-weight: bold; margin-bottom: 10px; }
                .subtitle { font-size: 18px; margin-bottom: 20px; }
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

  const renderAccountSection = (title: string, accounts: Account[], icon: React.ReactNode, total: number) => (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        {icon}
        <h3 className="text-lg font-semibold">{title}</h3>
        <Badge variant="secondary" className="ml-auto">
          Total: {formatCurrency(total)}
        </Badge>
      </div>
      <div className="space-y-2">
        {accounts.map((account) => (
          <div key={account.id} className="flex justify-between items-center py-2 border-b border-muted">
            <div className="flex items-center gap-3">
              <span className="font-mono text-sm text-muted-foreground">{account.code}</span>
              <span>{account.name}</span>
            </div>
            <span className="font-medium">{formatCurrency(account.balance)}</span>
          </div>
        ))}
      </div>
    </div>
  )

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p>Memuat data neraca...</p>
        </div>
      </div>
    )
  }

  if (!balanceSheetData) {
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
            <Scale className="h-8 w-8" />
            Neraca Keuangan
          </h2>
          <p className="text-muted-foreground mt-2">
            Laporan posisi keuangan perusahaan pada tanggal tertentu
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
          <div className="flex items-center gap-4">
            <div className="space-y-2">
              <Label htmlFor="reportDate">Tanggal Neraca</Label>
              <Input
                id="reportDate"
                type="date"
                value={reportDate}
                onChange={(e) => setReportDate(e.target.value)}
                className="w-48"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Balance Sheet Content */}
      <div id="balance-sheet-content">
        <Card>
          <CardHeader>
            <div className="text-center">
              <CardTitle className="text-2xl">NERACA KEUANGAN</CardTitle>
              <CardDescription>
                Per Tanggal {formatDate(reportDate)}
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Assets Section */}
              <div>
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-green-600">
                      <Building2 className="h-5 w-5" />
                      ASET
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {renderAccountSection("Aset Lancar", balanceSheetData.assets, <TrendingUp className="h-4 w-4" />, balanceSheetData.totalAssets)}
                  </CardContent>
                </Card>
              </div>

              {/* Liabilities & Equity Section */}
              <div className="space-y-6">
                {/* Liabilities */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-red-600">
                      <Shield className="h-5 w-5" />
                      KEWAJIBAN
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {renderAccountSection("Kewajiban Lancar", balanceSheetData.liabilities, <TrendingDown className="h-4 w-4" />, balanceSheetData.totalLiabilities)}
                  </CardContent>
                </Card>

                {/* Equity */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-blue-600">
                      <DollarSign className="h-5 w-5" />
                      EKUITAS
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {renderAccountSection("Modal", balanceSheetData.equity, <Scale className="h-4 w-4" />, balanceSheetData.totalEquity)}
                  </CardContent>
                </Card>

                {/* Total Liabilities & Equity */}
                <Card>
                  <CardContent className="pt-6">
                    <div className="flex justify-between items-center text-lg font-bold border-t-2 border-primary pt-4">
                      <span>Total Kewajiban & Ekuitas</span>
                      <span>{formatCurrency(balanceSheetData.totalLiabilities + balanceSheetData.totalEquity)}</span>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>

            {/* Balance Verification */}
            <Separator className="my-6" />
            <Card>
              <CardHeader>
                <CardTitle className="text-center">VERIFIKASI NERACA</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
                  <div>
                    <div className="text-2xl font-bold text-green-600">
                      {formatCurrency(balanceSheetData.totalAssets)}
                    </div>
                    <div className="text-sm text-muted-foreground">Total Aset</div>
                  </div>
                  <div className="flex items-center justify-center">
                    <div className="text-3xl">=</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-blue-600">
                      {formatCurrency(balanceSheetData.totalLiabilities + balanceSheetData.totalEquity)}
                    </div>
                    <div className="text-sm text-muted-foreground">Total Kewajiban + Ekuitas</div>
                  </div>
                </div>
                <div className="text-center mt-4">
                  <Badge 
                    variant={Math.abs(balanceSheetData.totalAssets - (balanceSheetData.totalLiabilities + balanceSheetData.totalEquity)) < 0.01 ? "default" : "destructive"}
                    className="text-lg px-4 py-2"
                  >
                    {Math.abs(balanceSheetData.totalAssets - (balanceSheetData.totalLiabilities + balanceSheetData.totalEquity)) < 0.01 
                      ? "NERACA SEIMBANG ✓" 
                      : "NERACA TIDAK SEIMBANG ✗"
                    }
                  </Badge>
                </div>
              </CardContent>
            </Card>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}