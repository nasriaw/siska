"use client"

import React from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { TrendingUp, TrendingDown, DollarSign, PieChart, BarChart3 } from "lucide-react"

interface Transaction {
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
}

interface FinancialReportsProps {
  transactions: Transaction[]
}

export function FinancialReports({ transactions }: FinancialReportsProps) {
  // Calculate summary data
  const totalIncome = transactions
    .filter(t => t.type === "INCOME")
    .reduce((sum, t) => sum + t.amount, 0)
  
  const totalExpense = transactions
    .filter(t => t.type === "EXPENSE")
    .reduce((sum, t) => sum + t.amount, 0)
  
  const balance = totalIncome - totalExpense

  // Calculate category breakdowns
  const incomeByCategory = transactions
    .filter(t => t.type === "INCOME" && t.category)
    .reduce((acc, t) => {
      const categoryName = t.category!.name
      const categoryColor = t.category!.color
      if (!acc[categoryName]) {
        acc[categoryName] = { amount: 0, color: categoryColor }
      }
      acc[categoryName].amount += t.amount
      return acc
    }, {} as Record<string, { amount: number; color?: string }>)

  const expenseByCategory = transactions
    .filter(t => t.type === "EXPENSE" && t.category)
    .reduce((acc, t) => {
      const categoryName = t.category!.name
      const categoryColor = t.category!.color
      if (!acc[categoryName]) {
        acc[categoryName] = { amount: 0, color: categoryColor }
      }
      acc[categoryName].amount += t.amount
      return acc
    }, {} as Record<string, { amount: number; color?: string }>)

  // Calculate monthly trends
  const monthlyData = transactions.reduce((acc, t) => {
    const month = new Date(t.date).toLocaleDateString("id-ID", { month: "short", year: "numeric" })
    if (!acc[month]) {
      acc[month] = { income: 0, expense: 0 }
    }
    if (t.type === "INCOME") {
      acc[month].income += t.amount
    } else {
      acc[month].expense += t.amount
    }
    return acc
  }, {} as Record<string, { income: number; expense: number }>)

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount)
  }

  const formatPercentage = (value: number, total: number) => {
    return total > 0 ? ((value / total) * 100).toFixed(1) : "0"
  }

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Pemasukan</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {formatCurrency(totalIncome)}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Pengeluaran</CardTitle>
            <TrendingDown className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {formatCurrency(totalExpense)}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Saldo Bersih</CardTitle>
            <DollarSign className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${balance >= 0 ? "text-blue-600" : "text-red-600"}`}>
              {formatCurrency(Math.abs(balance))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Transaksi</CardTitle>
            <PieChart className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">
              {transactions.length}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Income by Category */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-green-600" />
              Pemasukan per Kategori
            </CardTitle>
            <CardDescription>Distribusi pemasukan berdasarkan kategori</CardDescription>
          </CardHeader>
          <CardContent>
            {Object.keys(incomeByCategory).length > 0 ? (
              <div className="space-y-4">
                {Object.entries(incomeByCategory)
                  .sort(([,a], [,b]) => b.amount - a.amount)
                  .map(([category, data]) => (
                    <div key={category} className="space-y-2">
                      <div className="flex justify-between items-center">
                        <div className="flex items-center gap-2">
                          {data.color && (
                            <div
                              className="w-3 h-3 rounded-full"
                              style={{ backgroundColor: data.color }}
                            />
                          )}
                          <span className="font-medium">{category}</span>
                        </div>
                        <div className="text-right">
                          <div className="font-semibold">{formatCurrency(data.amount)}</div>
                          <div className="text-sm text-muted-foreground">
                            {formatPercentage(data.amount, totalIncome)}%
                          </div>
                        </div>
                      </div>
                      <Progress 
                        value={(data.amount / totalIncome) * 100} 
                        className="h-2"
                      />
                    </div>
                  ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-muted-foreground">Belum ada data pemasukan</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Expense by Category */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingDown className="h-5 w-5 text-red-600" />
              Pengeluaran per Kategori
            </CardTitle>
            <CardDescription>Distribusi pengeluaran berdasarkan kategori</CardDescription>
          </CardHeader>
          <CardContent>
            {Object.keys(expenseByCategory).length > 0 ? (
              <div className="space-y-4">
                {Object.entries(expenseByCategory)
                  .sort(([,a], [,b]) => b.amount - a.amount)
                  .map(([category, data]) => (
                    <div key={category} className="space-y-2">
                      <div className="flex justify-between items-center">
                        <div className="flex items-center gap-2">
                          {data.color && (
                            <div
                              className="w-3 h-3 rounded-full"
                              style={{ backgroundColor: data.color }}
                            />
                          )}
                          <span className="font-medium">{category}</span>
                        </div>
                        <div className="text-right">
                          <div className="font-semibold">{formatCurrency(data.amount)}</div>
                          <div className="text-sm text-muted-foreground">
                            {formatPercentage(data.amount, totalExpense)}%
                          </div>
                        </div>
                      </div>
                      <Progress 
                        value={(data.amount / totalExpense) * 100} 
                        className="h-2"
                      />
                    </div>
                  ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-muted-foreground">Belum ada data pengeluaran</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Monthly Trends */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-blue-600" />
            Tren Bulanan
          </CardTitle>
          <CardDescription>Perbandingan pemasukan dan pengeluaran per bulan</CardDescription>
        </CardHeader>
        <CardContent>
          {Object.keys(monthlyData).length > 0 ? (
            <div className="space-y-4">
              {Object.entries(monthlyData)
                .sort(([a], [b]) => new Date(a).getTime() - new Date(b).getTime())
                .slice(-6) // Show last 6 months
                .map(([month, data]) => {
                  const monthBalance = data.income - data.expense
                  return (
                    <div key={month} className="grid grid-cols-12 gap-4 items-center">
                      <div className="col-span-3 font-medium">{month}</div>
                      <div className="col-span-3">
                        <div className="text-green-600 font-semibold">
                          {formatCurrency(data.income)}
                        </div>
                        <div className="text-sm text-muted-foreground">Pemasukan</div>
                      </div>
                      <div className="col-span-3">
                        <div className="text-red-600 font-semibold">
                          {formatCurrency(data.expense)}
                        </div>
                        <div className="text-sm text-muted-foreground">Pengeluaran</div>
                      </div>
                      <div className="col-span-3 text-right">
                        <Badge variant={monthBalance >= 0 ? "default" : "destructive"}>
                          {monthBalance >= 0 ? "+" : ""}
                          {formatCurrency(Math.abs(monthBalance))}
                        </Badge>
                        <div className="text-sm text-muted-foreground">Saldo</div>
                      </div>
                    </div>
                  )
                })}
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-muted-foreground">Belum ada data untuk ditampilkan</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}