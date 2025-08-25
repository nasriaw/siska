"use client"

import React, { useState, useEffect, useCallback } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Building2, TrendingUp, TrendingDown, Package, Car, Home, Wrench, Calculator, Calendar } from "lucide-react"

interface AssetAccount {
  id: string
  code: string
  name: string
  type: "ASSET"
  balance: number
  description?: string
  parentId?: string
  category?: "CURRENT_ASSET" | "FIXED_ASSET" | "INTANGIBLE_ASSET" | "OTHER_ASSET"
}

interface AssetTransaction {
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
    type: "ASSET"
  }
}

interface AssetsReportProps {
  userId: string
}

export function AssetsReport({ userId }: AssetsReportProps) {
  const [assetAccounts, setAssetAccounts] = useState<AssetAccount[]>([])
  const [assetTransactions, setAssetTransactions] = useState<AssetTransaction[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedPeriod, setSelectedPeriod] = useState("current-month")
  const [selectedAssetType, setSelectedAssetType] = useState("all")
  const [error, setError] = useState<string | null>(null)

  const fetchAssetData = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      
      // Fetch asset accounts
      const accountsResponse = await fetch(`/api/accounts?userId=${userId}&type=ASSET`)
      if (accountsResponse.ok) {
        const accountsData = await accountsResponse.json()
        
        // Add asset categories based on account codes or names
        const categorizedAccounts = (accountsData || []).map((account: AssetAccount) => {
          let category: AssetAccount['category'] = "OTHER_ASSET"
          
          if (account.code?.startsWith('1') || account.code?.startsWith('11')) {
            category = "CURRENT_ASSET"
          } else if (account.code?.startsWith('12') || account.code?.startsWith('13')) {
            category = "FIXED_ASSET"
          } else if (account.name?.toLowerCase().includes('tanpa') || account.name?.toLowerCase().includes('hak')) {
            category = "INTANGIBLE_ASSET"
          }
          
          return { ...account, category }
        })
        
        setAssetAccounts(categorizedAccounts)
      } else {
        console.error("Failed to fetch asset accounts")
        setAssetAccounts([])
      }

      // Fetch transactions for asset accounts
      const transactionsResponse = await fetch(`/api/transactions?userId=${userId}`)
      if (transactionsResponse.ok) {
        const allTransactions = await transactionsResponse.json()
        
        // Filter transactions that might be asset-related
        const assetRelatedTransactions = (allTransactions || []).filter((t: AssetTransaction) => {
          try {
            return t.account?.type === 'ASSET' ||
                   t.description?.toLowerCase().includes('aset') ||
                   t.description?.toLowerCase().includes('pembelian') ||
                   t.description?.toLowerCase().includes('investasi') ||
                   t.category?.name?.toLowerCase().includes('aset')
          } catch (e) {
            return false
          }
        })
        
        setAssetTransactions(assetRelatedTransactions)
      } else {
        console.error("Failed to fetch transactions")
        setAssetTransactions([])
      }
    } catch (error) {
      console.error("Error fetching asset data:", error)
      setError("Failed to load asset data")
      setAssetAccounts([])
      setAssetTransactions([])
    } finally {
      setLoading(false)
    }
  }, [userId])

  useEffect(() => {
    fetchAssetData()
  }, [selectedPeriod, selectedAssetType, fetchAssetData])

  // Calculate asset summary with safe defaults
  const assetSummary = {
    totalCurrentAssets: assetAccounts
      .filter(acc => acc.category === "CURRENT_ASSET")
      .reduce((sum, acc) => sum + (acc.balance || 0), 0),
    totalFixedAssets: assetAccounts
      .filter(acc => acc.category === "FIXED_ASSET")
      .reduce((sum, acc) => sum + (acc.balance || 0), 0),
    totalIntangibleAssets: assetAccounts
      .filter(acc => acc.category === "INTANGIBLE_ASSET")
      .reduce((sum, acc) => sum + (acc.balance || 0), 0),
    totalOtherAssets: assetAccounts
      .filter(acc => acc.category === "OTHER_ASSET")
      .reduce((sum, acc) => sum + (acc.balance || 0), 0),
    totalAssetPurchases: assetTransactions
      .filter(t => t.type === "EXPENSE" && t.description?.toLowerCase().includes('pembelian'))
      .reduce((sum, t) => sum + (t.amount || 0), 0),
    totalAssetSales: assetTransactions
      .filter(t => t.type === "INCOME" && t.description?.toLowerCase().includes('penjualan'))
      .reduce((sum, t) => sum + (t.amount || 0), 0),
  }

  const totalAssets = assetSummary.totalCurrentAssets + assetSummary.totalFixedAssets + 
                     assetSummary.totalIntangibleAssets + assetSummary.totalOtherAssets

  const netAssetChange = assetSummary.totalAssetSales - assetSummary.totalAssetPurchases

  // Group transactions by asset type
  const transactionsByAssetType = assetTransactions.reduce((acc, transaction) => {
    try {
      const assetType = transaction.account?.name || 'Lainnya'
      if (!acc[assetType]) {
        acc[assetType] = []
      }
      acc[assetType].push(transaction)
    } catch (e) {
      console.error("Error grouping transaction:", e)
    }
    return acc
  }, {} as Record<string, AssetTransaction[]>)

  // Safe formatting function
  const formatCurrency = (amount: number) => {
    try {
      const safeAmount = amount || 0
      return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
      }).format(safeAmount)
    } catch (error) {
      return `Rp ${(amount || 0).toLocaleString('id-ID')}`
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

  // Get asset icon based on category
  const getAssetIcon = (category?: string) => {
    switch (category) {
      case "CURRENT_ASSET":
        return <Package className="w-4 h-4" />
      case "FIXED_ASSET":
        return <Building2 className="w-4 h-4" />
      case "INTANGIBLE_ASSET":
        return <Wrench className="w-4 h-4" />
      default:
        return <Calculator className="w-4 h-4" />
    }
  }

  // Get asset category name in Indonesian
  const getAssetCategoryName = (category?: string) => {
    switch (category) {
      case "CURRENT_ASSET":
        return "Aset Lancar"
      case "FIXED_ASSET":
        return "Aset Tetap"
      case "INTANGIBLE_ASSET":
        return "Aset Tak Berwujud"
      default:
        return "Aset Lainnya"
    }
  }

  if (error) {
    return (
      <div className="space-y-6">
        <Card>
          <CardContent className="p-6">
            <div className="text-center text-red-600">
              <h2 className="text-xl font-bold mb-2">Error Loading Asset Report</h2>
              <p>{error}</p>
              <Button onClick={fetchAssetData} className="mt-4">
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
          <h2 className="text-2xl font-bold">Laporan Aset</h2>
          <p className="text-muted-foreground">Ringkasan dan analisis aset perusahaan</p>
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
          <Select value={selectedAssetType} onValueChange={setSelectedAssetType}>
            <SelectTrigger className="w-[180px]">
              <Package className="w-4 h-4 mr-2" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Semua Aset</SelectItem>
              <SelectItem value="current">Aset Lancar</SelectItem>
              <SelectItem value="fixed">Aset Tetap</SelectItem>
              <SelectItem value="intangible">Aset Tak Berwujud</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Asset Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Aset Lancar</CardTitle>
            <Package className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {formatCurrency(assetSummary.totalCurrentAssets)}
            </div>
            <p className="text-xs text-muted-foreground">
              Kas, piutang, persediaan
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Aset Tetap</CardTitle>
            <Building2 className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {formatCurrency(assetSummary.totalFixedAssets)}
            </div>
            <p className="text-xs text-muted-foreground">
              Gedung, mesin, kendaraan
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Aset Tak Berwujud</CardTitle>
            <Wrench className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">
              {formatCurrency(assetSummary.totalIntangibleAssets)}
            </div>
            <p className="text-xs text-muted-foreground">
              Hak paten, merek dagang
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Semua Aset</CardTitle>
            <Calculator className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">
              {formatCurrency(totalAssets)}
            </div>
            <p className="text-xs text-muted-foreground">
              Total nilai seluruh aset
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Asset Movement */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pembelian Aset</CardTitle>
            <TrendingDown className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {formatCurrency(assetSummary.totalAssetPurchases)}
            </div>
            <p className="text-xs text-muted-foreground">
              Total pembelian aset periode ini
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Penjualan Aset</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {formatCurrency(assetSummary.totalAssetSales)}
            </div>
            <p className="text-xs text-muted-foreground">
              Total penjualan aset periode ini
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Asset Accounts */}
      <Card>
        <CardHeader>
          <CardTitle>Daftar Aset</CardTitle>
          <CardDescription>Daftar rekening aset dan saldo masing-masing</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {assetAccounts.length > 0 ? (
              assetAccounts.map((account) => (
                <div key={account.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center space-x-4">
                    <div className="text-blue-600">
                      {getAssetIcon(account.category)}
                    </div>
                    <div>
                      <div className="font-mono text-sm text-muted-foreground">{account.code}</div>
                      <div className="font-medium">{account.name}</div>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge variant="outline">
                          {getAssetCategoryName(account.category)}
                        </Badge>
                        {account.description && (
                          <div className="text-sm text-muted-foreground">{account.description}</div>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-blue-600">
                      {formatCurrency(account.balance)}
                    </div>
                    <Badge variant="secondary">
                      Aktif
                    </Badge>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                Belum ada rekening aset yang terdaftar
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Asset Transactions */}
      <Card>
        <CardHeader>
          <CardTitle>Transaksi Aset</CardTitle>
          <CardDescription>Riwayat transaksi terkait aset</CardDescription>
        </CardHeader>
        <CardContent>
          {assetTransactions.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Tanggal</TableHead>
                  <TableHead>Keterangan</TableHead>
                  <TableHead>Akun</TableHead>
                  <TableHead>Jenis</TableHead>
                  <TableHead className="text-right">Jumlah</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {assetTransactions.map((transaction) => (
                  <TableRow key={transaction.id}>
                    <TableCell className="font-medium">
                      {formatDate(transaction.date)}
                    </TableCell>
                    <TableCell>{transaction.description}</TableCell>
                    <TableCell>
                      <Badge variant="outline">
                        {transaction.account?.name || 'Lainnya'}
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
              Belum ada transaksi aset yang tercatat
            </div>
          )}
        </CardContent>
      </Card>

      {/* Asset Summary by Type */}
      {Object.keys(transactionsByAssetType).length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Ringkasan per Jenis Aset</CardTitle>
            <CardDescription>Breakdown transaksi aset berdasarkan jenis</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {Object.entries(transactionsByAssetType).map(([assetType, transactions]) => {
                const totalIncome = transactions
                  .filter(t => t.type === "INCOME")
                  .reduce((sum, t) => sum + (t.amount || 0), 0)
                const totalExpense = transactions
                  .filter(t => t.type === "EXPENSE")
                  .reduce((sum, t) => sum + (t.amount || 0), 0)
                const netAmount = totalIncome - totalExpense

                return (
                  <div key={assetType} className="p-4 border rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium">{assetType}</h4>
                      <Badge variant={netAmount >= 0 ? "default" : "destructive"}>
                        {netAmount >= 0 ? 'Net Gain' : 'Net Loss'}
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
                        <div className={`font-medium ${netAmount >= 0 ? 'text-green-600' : 'text-red-600'}`}>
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