"use client"

import React, { useState, useEffect, useCallback } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Calculator, FileText, TrendingUp, TrendingDown, Calendar } from "lucide-react"

interface TaxAccount {
  id: string
  code: string
  name: string
  type: "TAX"
  balance: number
  description?: string
}

interface TaxTransaction {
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
    type: "TAX"
  }
}

interface TaxReportProps {
  userId: string
}

export function TaxReport({ userId }: TaxReportProps) {
  const [taxAccounts, setTaxAccounts] = useState<TaxAccount[]>([])
  const [taxTransactions, setTaxTransactions] = useState<TaxTransaction[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedPeriod, setSelectedPeriod] = useState("current-month")
  const [selectedTaxType, setSelectedTaxType] = useState("all")
  const [error, setError] = useState<string | null>(null)

  const fetchTaxData = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      
      // Fetch tax accounts
      const accountsResponse = await fetch(`/api/accounts?userId=${userId}&type=TAX`)
      if (accountsResponse.ok) {
        const accountsData = await accountsResponse.json()
        setTaxAccounts(accountsData || [])
      } else {
        console.error("Failed to fetch tax accounts")
        setTaxAccounts([])
      }

      // Fetch transactions for tax accounts
      const transactionsResponse = await fetch(`/api/transactions?userId=${userId}`)
      if (transactionsResponse.ok) {
        const allTransactions = await transactionsResponse.json()
        
        // Filter transactions that might be tax-related
        const taxRelatedTransactions = (allTransactions || []).filter((t: TaxTransaction) => {
          try {
            return t.category?.name?.toLowerCase().includes('pajak') || 
                   t.description?.toLowerCase().includes('pajak') ||
                   t.account?.type === 'TAX'
          } catch (e) {
            return false
          }
        })
        
        setTaxTransactions(taxRelatedTransactions)
      } else {
        console.error("Failed to fetch transactions")
        setTaxTransactions([])
      }
    } catch (error) {
      console.error("Error fetching tax data:", error)
      setError("Failed to load tax data")
      setTaxAccounts([])
      setTaxTransactions([])
    } finally {
      setLoading(false)
    }
  }, [userId, setTaxAccounts, setTaxTransactions, setLoading, setError])

  useEffect(() => {
    fetchTaxData()
  }, [selectedPeriod, selectedTaxType, fetchTaxData])

  // Calculate tax summary with safe defaults
  const taxSummary = {
    totalTaxPayable: taxAccounts
      .filter(acc => acc.balance > 0)
      .reduce((sum, acc) => sum + (acc.balance || 0), 0),
    totalTaxReceivable: taxAccounts
      .filter(acc => acc.balance < 0)
      .reduce((sum, acc) => sum + Math.abs(acc.balance || 0), 0),
    totalTaxPaid: taxTransactions
      .filter(t => t.type === "EXPENSE" && t.description?.toLowerCase().includes('pajak'))
      .reduce((sum, t) => sum + (t.amount || 0), 0),
    totalTaxCollected: taxTransactions
      .filter(t => t.type === "INCOME" && t.description?.toLowerCase().includes('pajak'))
      .reduce((sum, t) => sum + (t.amount || 0), 0),
  }

  const netTaxPosition = taxSummary.totalTaxCollected - taxSummary.totalTaxPaid

  // Group transactions by tax type
  const transactionsByTaxType = taxTransactions.reduce((acc, transaction) => {
    try {
      const taxType = transaction.category?.name || 'Lainnya'
      if (!acc[taxType]) {
        acc[taxType] = []
      }
      acc[taxType].push(transaction)
    } catch (e) {
      console.error("Error grouping transaction:", e)
    }
    return acc
  }, {} as Record<string, TaxTransaction[]>)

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

  if (error) {
    return (
      <div className="space-y-6">
        <Card>
          <CardContent className="p-6">
            <div className="text-center text-red-600">
              <h2 className="text-xl font-bold mb-2">Error Loading Tax Report</h2>
              <p>{error}</p>
              <Button onClick={fetchTaxData} className="mt-4">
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
          <h2 className="text-2xl font-bold">Laporan Pajak</h2>
          <p className="text-muted-foreground">Ringkasan dan analisis kewajiban pajak</p>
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
          <Select value={selectedTaxType} onValueChange={setSelectedTaxType}>
            <SelectTrigger className="w-[180px]">
              <FileText className="w-4 h-4 mr-2" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Semua Pajak</SelectItem>
              <SelectItem value="pph">PPh</SelectItem>
              <SelectItem value="ppn">PPN</SelectItem>
              <SelectItem value="pbb">PBB</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Tax Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Pajak Terutang</CardTitle>
            <TrendingUp className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {formatCurrency(taxSummary.totalTaxPayable)}
            </div>
            <p className="text-xs text-muted-foreground">
              Jumlah pajak yang harus dibayar
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Pajak Dapat Dikreditkan</CardTitle>
            <TrendingDown className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {formatCurrency(taxSummary.totalTaxReceivable)}
            </div>
            <p className="text-xs text-muted-foreground">
              Jumlah pajak yang dapat dikreditkan
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Pajak Dibayar</CardTitle>
            <Calculator className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {formatCurrency(taxSummary.totalTaxPaid)}
            </div>
            <p className="text-xs text-muted-foreground">
              Jumlah pajak yang sudah dibayar
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Posisi Pajak Netto</CardTitle>
            <FileText className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${netTaxPosition >= 0 ? 'text-red-600' : 'text-green-600'}`}>
              {formatCurrency(Math.abs(netTaxPosition))}
            </div>
            <p className="text-xs text-muted-foreground">
              {netTaxPosition >= 0 ? 'Masih harus dibayar' : 'Lebih bayar'}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Tax Accounts */}
      <Card>
        <CardHeader>
          <CardTitle>Rekening Pajak</CardTitle>
          <CardDescription>Daftar rekening pajak dan saldo masing-masing</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {taxAccounts.length > 0 ? (
              taxAccounts.map((account) => (
                <div key={account.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center space-x-4">
                    <div className="font-mono text-sm text-muted-foreground">{account.code}</div>
                    <div>
                      <div className="font-medium">{account.name}</div>
                      {account.description && (
                        <div className="text-sm text-muted-foreground">{account.description}</div>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className={`font-bold ${account.balance >= 0 ? 'text-red-600' : 'text-green-600'}`}>
                      {formatCurrency(Math.abs(account.balance))}
                    </div>
                    <Badge variant={account.balance >= 0 ? "destructive" : "secondary"}>
                      {account.balance >= 0 ? 'Terutang' : 'Dapat Dikreditkan'}
                    </Badge>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                Belum ada rekening pajak yang terdaftar
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Tax Transactions */}
      <Card>
        <CardHeader>
          <CardTitle>Transaksi Pajak</CardTitle>
          <CardDescription>Riwayat transaksi terkait pajak</CardDescription>
        </CardHeader>
        <CardContent>
          {taxTransactions.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Tanggal</TableHead>
                  <TableHead>Keterangan</TableHead>
                  <TableHead>Kategori</TableHead>
                  <TableHead>Jenis</TableHead>
                  <TableHead className="text-right">Jumlah</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {taxTransactions.map((transaction) => (
                  <TableRow key={transaction.id}>
                    <TableCell className="font-medium">
                      {formatDate(transaction.date)}
                    </TableCell>
                    <TableCell>{transaction.description}</TableCell>
                    <TableCell>
                      <Badge variant="outline">
                        {transaction.category?.name || 'Lainnya'}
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
              Belum ada transaksi pajak yang tercatat
            </div>
          )}
        </CardContent>
      </Card>

      {/* Tax Summary by Type */}
      {Object.keys(transactionsByTaxType).length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Ringkasan per Jenis Pajak</CardTitle>
            <CardDescription>Breakdown transaksi pajak berdasarkan jenis</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {Object.entries(transactionsByTaxType).map(([taxType, transactions]) => {
                const totalIncome = transactions
                  .filter(t => t.type === "INCOME")
                  .reduce((sum, t) => sum + (t.amount || 0), 0)
                const totalExpense = transactions
                  .filter(t => t.type === "EXPENSE")
                  .reduce((sum, t) => sum + (t.amount || 0), 0)
                const netAmount = totalIncome - totalExpense

                return (
                  <div key={taxType} className="p-4 border rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium">{taxType}</h4>
                      <Badge variant={netAmount >= 0 ? "destructive" : "secondary"}>
                        {netAmount >= 0 ? 'Terutang' : 'Dapat Dikreditkan'}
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
                        <div className={`font-medium ${netAmount >= 0 ? 'text-red-600' : 'text-green-600'}`}>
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