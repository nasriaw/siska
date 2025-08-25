"use client"

import React, { useState, useEffect, useCallback } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { BarChart3, TrendingUp, TrendingDown, Package, ShoppingCart, Calculator, Calendar, Truck, Factory } from "lucide-react"

interface COGSAccount {
  id: string
  code: string
  name: string
  type: "EXPENSE"
  balance: number
  description?: string
  category?: "RAW_MATERIALS" | "DIRECT_LABOR" | "MANUFACTURING_OVERHEAD" | "OTHER_COGS"
}

interface COGSTransaction {
  id: string
  amount: number
  description: string
  date: string
  type: "INCOME" | "EXPENSE"
  category?: {
    id: string
    name: string
    type: "INCOME" | "EXPENSE"
    color?: string
  }
  accountId?: string
  account?: {
    id: string
    name: string
    type: "EXPENSE"
  }
}

interface COGSReportProps {
  userId: string
}

export function CostOfGoodsSoldReport({ userId }: COGSReportProps) {
  const [cogsAccounts, setCogsAccounts] = useState<COGSAccount[]>([])
  const [cogsTransactions, setCogsTransactions] = useState<COGSTransaction[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedPeriod, setSelectedPeriod] = useState("current-month")
  const [selectedCOGSType, setSelectedCOGSType] = useState("all")
  const [error, setError] = useState<string | null>(null)

  const fetchCOGSData = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      
      // Fetch COGS accounts (expense accounts related to cost of goods sold)
      const accountsResponse = await fetch(`/api/accounts?userId=${userId}&type=EXPENSE`)
      if (accountsResponse.ok) {
        const accountsData = await accountsResponse.json()
        
        // Filter and categorize COGS accounts
        const cogsAccountsData = (accountsData || []).filter((account: COGSAccount) => {
          return account.name?.toLowerCase().includes('hpp') ||
                 account.name?.toLowerCase().includes('pokok') ||
                 account.name?.toLowerCase().includes('bahan') ||
                 account.name?.toLowerCase().includes('tenaga') ||
                 account.name?.toLowerCase().includes('produksi') ||
                 account.code?.startsWith('5') // Expense accounts typically start with 5
        }).map((account: COGSAccount) => {
          let category: COGSAccount['category'] = "OTHER_COGS"
          
          if (account.name?.toLowerCase().includes('bahan') || account.name?.toLowerCase().includes('material')) {
            category = "RAW_MATERIALS"
          } else if (account.name?.toLowerCase().includes('tenaga') || account.name?.toLowerCase().includes('gaji')) {
            category = "DIRECT_LABOR"
          } else if (account.name?.toLowerCase().includes('produksi') || account.name?.toLowerCase().includes('overhead')) {
            category = "MANUFACTURING_OVERHEAD"
          }
          
          return { ...account, category }
        })
        
        setCogsAccounts(cogsAccountsData)
      } else {
        console.error("Failed to fetch COGS accounts")
        setCogsAccounts([])
      }

      // Fetch transactions for COGS
      const transactionsResponse = await fetch(`/api/transactions?userId=${userId}`)
      if (transactionsResponse.ok) {
        const allTransactions = await transactionsResponse.json()
        
        // Filter transactions that might be COGS-related
        const cogsRelatedTransactions = (allTransactions || []).filter((t: COGSTransaction) => {
          try {
            return t.account?.type === 'EXPENSE' ||
                   t.description?.toLowerCase().includes('hpp') ||
                   t.description?.toLowerCase().includes('pokok') ||
                   t.description?.toLowerCase().includes('bahan') ||
                   t.description?.toLowerCase().includes('produksi') ||
                   t.category?.name?.toLowerCase().includes('hpp') ||
                   t.category?.name?.toLowerCase().includes('pokok')
          } catch (e) {
            return false
          }
        })
        
        setCogsTransactions(cogsRelatedTransactions)
      } else {
        console.error("Failed to fetch transactions")
        setCogsTransactions([])
      }
    } catch (error) {
      console.error("Error fetching COGS data:", error)
      setError("Failed to load COGS data")
      setCogsAccounts([])
      setCogsTransactions([])
    } finally {
      setLoading(false)
    }
  }, [userId])

  useEffect(() => {
    fetchCOGSData()
  }, [selectedPeriod, selectedCOGSType, fetchCOGSData])

  // Calculate COGS summary with safe defaults
  const cogsSummary = {
    totalRawMaterials: cogsAccounts
      .filter(acc => acc.category === "RAW_MATERIALS")
      .reduce((sum, acc) => sum + Math.abs(acc.balance || 0), 0),
    totalDirectLabor: cogsAccounts
      .filter(acc => acc.category === "DIRECT_LABOR")
      .reduce((sum, acc) => sum + Math.abs(acc.balance || 0), 0),
    totalManufacturingOverhead: cogsAccounts
      .filter(acc => acc.category === "MANUFACTURING_OVERHEAD")
      .reduce((sum, acc) => sum + Math.abs(acc.balance || 0), 0),
    totalOtherCOGS: cogsAccounts
      .filter(acc => acc.category === "OTHER_COGS")
      .reduce((sum, acc) => sum + Math.abs(acc.balance || 0), 0),
    totalCOGSPurchases: cogsTransactions
      .filter(t => t.type === "EXPENSE" && (
        t.description?.toLowerCase().includes('pembelian') ||
        t.description?.toLowerCase().includes('bahan') ||
        t.description?.toLowerCase().includes('hpp')
      ))
      .reduce((sum, t) => sum + (t.amount || 0), 0),
    totalCOGSAdjustments: cogsTransactions
      .filter(t => t.description?.toLowerCase().includes('penyesuaian') || 
                     t.description?.toLowerCase().includes('adjustment'))
      .reduce((sum, t) => sum + (t.amount || 0), 0),
  }

  const totalCOGS = cogsSummary.totalRawMaterials + cogsSummary.totalDirectLabor + 
                   cogsSummary.totalManufacturingOverhead + cogsSummary.totalOtherCOGS

  const netCOGSChange = cogsSummary.totalCOGSPurchases - cogsSummary.totalCOGSAdjustments

  // Group transactions by COGS type
  const transactionsByCOGSType = cogsTransactions.reduce((acc, transaction) => {
    try {
      const cogsType = transaction.category?.name || transaction.account?.name || 'Lainnya'
      if (!acc[cogsType]) {
        acc[cogsType] = []
      }
      acc[cogsType].push(transaction)
    } catch (e) {
      console.error("Error grouping transaction:", e)
    }
    return acc
  }, {} as Record<string, COGSTransaction[]>)

  // Safe formatting function
  const formatCurrency = (amount: number) => {
    try {
      const safeAmount = Math.abs(amount || 0)
      return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
      }).format(safeAmount)
    } catch (error) {
      return `Rp ${Math.abs(amount || 0).toLocaleString('id-ID')}`
    }
  }

  // Safe date formatting function
  const formatDate = (dateString: string) => {
    try {
      return new Date(dateString).toLocaleDateString('id-ID')
    } catch (error) {
      return dateString || 'Invalid date'
    }
  }

  // Get COGS icon based on category
  const getCOGSIcon = (category?: string) => {
    switch (category) {
      case "RAW_MATERIALS":
        return <Package className="w-4 h-4" />
      case "DIRECT_LABOR":
        return <Factory className="w-4 h-4" />
      case "MANUFACTURING_OVERHEAD":
        return <Truck className="w-4 h-4" />
      default:
        return <Calculator className="w-4 h-4" />
    }
  }

  // Get COGS category name in Indonesian
  const getCOGSCategoryName = (category?: string) => {
    switch (category) {
      case "RAW_MATERIALS":
        return "Bahan Baku"
      case "DIRECT_LABOR":
        return "Tenaga Kerja Langsung"
      case "MANUFACTURING_OVERHEAD":
        return "Overhead Pabrik"
      default:
        return "HPP Lainnya"
    }
  }

  if (error) {
    return (
      <div className="space-y-6">
        <Card>
          <CardContent className="p-6">
            <div className="text-center text-red-600">
              <h2 className="text-xl font-bold mb-2">Error Loading COGS Report</h2>
              <p>{error}</p>
              <Button onClick={fetchCOGSData} className="mt-4">
                Try Again
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <Card key={i}>
              <CardHeader className="pb-2">
                <div className="h-4 bg-gray-200 rounded animate-pulse"></div>
              </CardHeader>
              <CardContent>
                <div className="h-8 bg-gray-200 rounded animate-pulse"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Laporan Harga Pokok Penjualan</h2>
          <p className="text-muted-foreground">Analisis biaya produksi dan harga pokok penjualan</p>
        </div>
        <div className="flex gap-2">
          <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
            <SelectTrigger className="w-[180px]">
              <Calendar className="w-4 h-4 mr-2" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="current-month">Bulan Ini</SelectItem>
              <SelectItem value="last-month">Bulan Lalu</SelectItem>
              <SelectItem value="current-quarter">Kuartal Ini</SelectItem>
              <SelectItem value="current-year">Tahun Ini</SelectItem>
            </SelectContent>
          </Select>
          <Select value={selectedCOGSType} onValueChange={setSelectedCOGSType}>
            <SelectTrigger className="w-[180px]">
              <BarChart3 className="w-4 h-4 mr-2" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Semua HPP</SelectItem>
              <SelectItem value="raw-materials">Bahan Baku</SelectItem>
              <SelectItem value="direct-labor">Tenaga Kerja</SelectItem>
              <SelectItem value="overhead">Overhead</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* COGS Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Bahan Baku</CardTitle>
            <Package className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {formatCurrency(cogsSummary.totalRawMaterials)}
            </div>
            <p className="text-xs text-muted-foreground">
              Total biaya bahan baku
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tenaga Kerja Langsung</CardTitle>
            <Factory className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {formatCurrency(cogsSummary.totalDirectLabor)}
            </div>
            <p className="text-xs text-muted-foreground">
              Total biaya tenaga kerja
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Overhead Pabrik</CardTitle>
            <Truck className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">
              {formatCurrency(cogsSummary.totalManufacturingOverhead)}
            </div>
            <p className="text-xs text-muted-foreground">
              Total biaya overhead
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total HPP</CardTitle>
            <Calculator className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {formatCurrency(totalCOGS)}
            </div>
            <p className="text-xs text-muted-foreground">
              Total harga pokok penjualan
            </p>
          </CardContent>
        </Card>
      </div>

      {/* COGS Movement */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pembelian HPP</CardTitle>
            <TrendingDown className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {formatCurrency(cogsSummary.totalCOGSPurchases)}
            </div>
            <p className="text-xs text-muted-foreground">
              Total pembelian bahan & biaya produksi
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Penyesuaian HPP</CardTitle>
            <TrendingUp className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {formatCurrency(cogsSummary.totalCOGSAdjustments)}
            </div>
            <p className="text-xs text-muted-foreground">
              Total penyesuaian persediaan
            </p>
          </CardContent>
        </Card>
      </div>

      {/* COGS Breakdown Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Breakdown HPP</CardTitle>
          <CardDescription>Komposisi harga pokok penjualan berdasarkan kategori</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">
                  {formatCurrency(cogsSummary.totalRawMaterials)}
                </div>
                <div className="text-sm text-muted-foreground">Bahan Baku</div>
                <div className="text-xs text-muted-foreground">
                  {totalCOGS > 0 ? ((cogsSummary.totalRawMaterials / totalCOGS) * 100).toFixed(1) : 0}%
                </div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">
                  {formatCurrency(cogsSummary.totalDirectLabor)}
                </div>
                <div className="text-sm text-muted-foreground">Tenaga Kerja</div>
                <div className="text-xs text-muted-foreground">
                  {totalCOGS > 0 ? ((cogsSummary.totalDirectLabor / totalCOGS) * 100).toFixed(1) : 0}%
                </div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">
                  {formatCurrency(cogsSummary.totalManufacturingOverhead)}
                </div>
                <div className="text-sm text-muted-foreground">Overhead</div>
                <div className="text-xs text-muted-foreground">
                  {totalCOGS > 0 ? ((cogsSummary.totalManufacturingOverhead / totalCOGS) * 100).toFixed(1) : 0}%
                </div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-orange-600">
                  {formatCurrency(cogsSummary.totalOtherCOGS)}
                </div>
                <div className="text-sm text-muted-foreground">Lainnya</div>
                <div className="text-xs text-muted-foreground">
                  {totalCOGS > 0 ? ((cogsSummary.totalOtherCOGS / totalCOGS) * 100).toFixed(1) : 0}%
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* COGS Accounts */}
      <Card>
        <CardHeader>
          <CardTitle>Akun HPP</CardTitle>
          <CardDescription>Daftar akun harga pokok penjualan dan saldo masing-masing</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {cogsAccounts.length > 0 ? (
              cogsAccounts.map((account) => (
                <div key={account.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center space-x-4">
                    <div className="text-red-600">
                      {getCOGSIcon(account.category)}
                    </div>
                    <div>
                      <div className="font-mono text-sm text-muted-foreground">{account.code}</div>
                      <div className="font-medium">{account.name}</div>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge variant="outline">
                          {getCOGSCategoryName(account.category)}
                        </Badge>
                        {account.description && (
                          <div className="text-sm text-muted-foreground">{account.description}</div>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-red-600">
                      {formatCurrency(account.balance)}
                    </div>
                    <Badge variant="destructive">
                      Beban
                    </Badge>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                Belum ada akun HPP yang terdaftar
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* COGS Transactions */}
      <Card>
        <CardHeader>
          <CardTitle>Transaksi HPP</CardTitle>
          <CardDescription>Riwayat transaksi terkait harga pokok penjualan</CardDescription>
        </CardHeader>
        <CardContent>
          {cogsTransactions.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Tanggal</TableHead>
                  <TableHead>Keterangan</TableHead>
                  <TableHead>Akun/Kategori</TableHead>
                  <TableHead>Jenis</TableHead>
                  <TableHead className="text-right">Jumlah</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {cogsTransactions.map((transaction) => (
                  <TableRow key={transaction.id}>
                    <TableCell className="font-medium">
                      {formatDate(transaction.date)}
                    </TableCell>
                    <TableCell>{transaction.description}</TableCell>
                    <TableCell>
                      <Badge variant="outline">
                        {transaction.account?.name || transaction.category?.name || 'Lainnya'}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant={transaction.type === "INCOME" ? "default" : "destructive"}>
                        {transaction.type === "INCOME" ? "Pemasukan" : "Pengeluaran"}
                      </Badge>
                    </TableCell>
                    <TableCell className={`text-right font-medium ${
                      transaction.type === "INCOME" ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {transaction.type === "INCOME" ? '+' : '-'}
                      {formatCurrency(transaction.amount)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              Belum ada transaksi HPP yang tercatat
            </div>
          )}
        </CardContent>
      </Card>

      {/* COGS Summary by Type */}
      {Object.keys(transactionsByCOGSType).length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Ringkasan per Jenis HPP</CardTitle>
            <CardDescription>Breakdown transaksi HPP berdasarkan jenis</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {Object.entries(transactionsByCOGSType).map(([cogsType, transactions]) => {
                const totalIncome = transactions
                  .filter(t => t.type === "INCOME")
                  .reduce((sum, t) => sum + (t.amount || 0), 0)
                const totalExpense = transactions
                  .filter(t => t.type === "EXPENSE")
                  .reduce((sum, t) => sum + (t.amount || 0), 0)
                const netAmount = totalIncome - totalExpense

                return (
                  <div key={cogsType} className="p-4 border rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium">{cogsType}</h4>
                      <Badge variant={netAmount <= 0 ? "destructive" : "secondary"}>
                        {netAmount <= 0 ? 'Beban' : 'Adjustment'}
                      </Badge>
                    </div>
                    <div className="grid grid-cols-3 gap-4 text-sm">
                      <div>
                        <div className="text-muted-foreground">Pemasukan</div>
                        <div className="font-medium text-green-600">
                          {formatCurrency(totalIncome)}
                        </div>
                      </div>
                      <div>
                        <div className="text-muted-foreground">Pengeluaran</div>
                        <div className="font-medium text-red-600">
                          {formatCurrency(totalExpense)}
                        </div>
                      </div>
                      <div>
                        <div className="text-muted-foreground">Netto</div>
                        <div className={`font-medium ${netAmount <= 0 ? 'text-red-600' : 'text-green-600'}`}>
                          {formatCurrency(Math.abs(netAmount))}
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}