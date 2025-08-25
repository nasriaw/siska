"use client"

import React, { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Plus, TrendingUp, TrendingDown, DollarSign, PiggyBank, CreditCard, ShoppingCart, Settings, Shield, Printer, Building2, FileText, Package, BarChart3 } from "lucide-react"
import { TransactionForm } from "@/components/transaction-form"
import { TransactionList } from "@/components/transaction-list"
import { CategoryForm } from "@/components/category-form"
import { CategoryList } from "@/components/category-list"
import { FinancialReports } from "@/components/financial-reports"
import { PrintableReport } from "@/components/printable-report"
import { AdminPanel } from "@/components/admin-panel"
import { AccountForm } from "@/components/account-form"
import { AccountList } from "@/components/account-list"
import { BalanceSheet } from "@/components/balance-sheet"
import { IncomeStatement } from "@/components/income-statement"
import { CashFlowStatement } from "@/components/cash-flow-statement"
import { TaxReport } from "@/components/tax-report"
import { AssetsReport } from "@/components/assets-report"
import { CostOfGoodsSoldReport } from "@/components/cogs-report"
import { getAdminConfig, validateAdminCredentials } from "@/lib/admin-config"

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

interface Category {
  id: string
  name: string
  type: "INCOME" | "EXPENSE"
  description?: string
  color?: string
}

interface Account {
  id: string
  code: string
  name: string
  type: "ASSET" | "LIABILITY" | "EQUITY" | "REVENUE" | "EXPENSE" | "TAX"
  description?: string
  balance: number
  parentId?: string
}

interface User {
  id: string
  email: string
  name?: string
  createdAt: string
  isActive: boolean
  role: "admin" | "user"
}

export default function Home() {
  const [activeTab, setActiveTab] = useState("dashboard")
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [accounts, setAccounts] = useState<Account[]>([])
  const [loading, setLoading] = useState(true)
  const [showAdminPanel, setShowAdminPanel] = useState(false)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [showPrintDialog, setShowPrintDialog] = useState(false)
  const [showAccountDialog, setShowAccountDialog] = useState(false)
  
  // Mock user ID - in real app this would come from authentication
  const userId = "user-1"

  useEffect(() => {
    fetchTransactions()
    fetchCategories()
    fetchAccounts()
  }, [])

  const fetchTransactions = async () => {
    try {
      const response = await fetch(`/api/transactions?userId=${userId}`)
      if (response.ok) {
        const data = await response.json()
        setTransactions(data)
      }
    } catch (error) {
      console.error("Error fetching transactions:", error)
    } finally {
      setLoading(false)
    }
  }

  const fetchCategories = async () => {
    try {
      const response = await fetch(`/api/categories?userId=${userId}`)
      if (response.ok) {
        const data = await response.json()
        setCategories(data)
      } else {
        // Fallback to mock categories if API fails
        const mockCategories: Category[] = [
          { id: "1", name: "Gaji", type: "INCOME", color: "#10b981" },
          { id: "2", name: "Freelance", type: "INCOME", color: "#3b82f6" },
          { id: "3", name: "Makanan", type: "EXPENSE", color: "#ef4444" },
          { id: "4", name: "Transportasi", type: "EXPENSE", color: "#f59e0b" },
          { id: "5", name: "Belanja", type: "EXPENSE", color: "#8b5cf6" },
        ]
        setCategories(mockCategories)
      }
    } catch (error) {
      console.error("Error fetching categories:", error)
      // Fallback to mock categories
      const mockCategories: Category[] = [
        { id: "1", name: "Gaji", type: "INCOME", color: "#10b981" },
        { id: "2", name: "Freelance", type: "INCOME", color: "#3b82f6" },
        { id: "3", name: "Makanan", type: "EXPENSE", color: "#ef4444" },
        { id: "4", name: "Transportasi", type: "EXPENSE", color: "#f59e0b" },
        { id: "5", name: "Belanja", type: "EXPENSE", color: "#8b5cf6" },
      ]
      setCategories(mockCategories)
    }
  }

  const fetchAccounts = async () => {
    try {
      const response = await fetch(`/api/accounts?userId=${userId}`)
      if (response.ok) {
        const data = await response.json()
        setAccounts(data)
      } else {
        // Fallback to mock accounts if API fails
        const mockAccounts: Account[] = [
          { id: "1", code: "111", name: "Kas", type: "ASSET", balance: 0 },
          { id: "2", code: "112", name: "Bank BCA", type: "ASSET", balance: 0 },
          { id: "3", code: "211", name: "Utang Usaha", type: "LIABILITY", balance: 0 },
          { id: "4", code: "311", name: "Modal", type: "EQUITY", balance: 0 },
          { id: "5", code: "411", name: "Pendapatan Jasa", type: "REVENUE", balance: 0 },
          { id: "6", code: "511", name: "Beban Gaji", type: "EXPENSE", balance: 0 },
          { id: "7", code: "512", name: "Beban Sewa", type: "EXPENSE", balance: 0 },
          { id: "8", code: "611", name: "Pajak Penghasilan", type: "TAX", balance: 0 },
        ]
        setAccounts(mockAccounts)
      }
    } catch (error) {
      console.error("Error fetching accounts:", error)
      // Fallback to mock accounts
      const mockAccounts: Account[] = [
        { id: "1", code: "111", name: "Kas", type: "ASSET", balance: 10000000 },
        { id: "2", code: "112", name: "Bank BCA", type: "ASSET", balance: 50000000 },
        { id: "3", code: "211", name: "Utang Usaha", type: "LIABILITY", balance: 5000000 },
        { id: "4", code: "311", name: "Modal", type: "EQUITY", balance: 55000000 },
        { id: "5", code: "411", name: "Pendapatan Jasa", type: "REVENUE", balance: 25000000 },
        { id: "6", code: "511", name: "Beban Gaji", type: "EXPENSE", balance: 15000000 },
        { id: "7", code: "512", name: "Beban Sewa", type: "EXPENSE", balance: 5000000 },
        { id: "8", code: "611", name: "Pajak Penghasilan", type: "TAX", balance: 2000000 },
      ]
      setAccounts(mockAccounts)
    }
  }

  const handleCreateTransaction = async (data: any) => {
    try {
      const response = await fetch("/api/transactions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ ...data, userId }),
      })

      if (response.ok) {
        await fetchTransactions()
      }
    } catch (error) {
      console.error("Error creating transaction:", error)
    }
  }

  const handleEditTransaction = (transaction: Transaction) => {
    // TODO: Implement edit functionality
    console.log("Edit transaction:", transaction)
  }

  const handleDeleteTransaction = async (id: string) => {
    if (confirm("Apakah Anda yakin ingin menghapus transaksi ini?")) {
      try {
        const response = await fetch(`/api/transactions/${id}`, {
          method: "DELETE",
        })

        if (response.ok) {
          await fetchTransactions()
        }
      } catch (error) {
        console.error("Error deleting transaction:", error)
      }
    }
  }

  const handleCreateCategory = async (data: any) => {
    try {
      const response = await fetch("/api/categories", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ ...data, userId }),
      })

      if (response.ok) {
        await fetchCategories()
      }
    } catch (error) {
      console.error("Error creating category:", error)
    }
  }

  const handleEditCategory = (category: Category) => {
    // TODO: Implement edit functionality
    console.log("Edit category:", category)
  }

  const handleDeleteCategory = async (id: string) => {
    if (confirm("Apakah Anda yakin ingin menghapus kategori ini?")) {
      try {
        const response = await fetch(`/api/categories/${id}`, {
          method: "DELETE",
        })

        if (response.ok) {
          await fetchCategories()
        }
      } catch (error) {
        console.error("Error deleting category:", error)
      }
    }
  }

  const handleCreateAccount = async (data: any) => {
    try {
      const response = await fetch("/api/accounts", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ ...data, userId }),
      })

      if (response.ok) {
        await fetchAccounts()
        setShowAccountDialog(false)
      }
    } catch (error) {
      console.error("Error creating account:", error)
    }
  }

  const handleEditAccount = (account: Account) => {
    // TODO: Implement edit functionality
    console.log("Edit account:", account)
  }

  const handleDeleteAccount = async (id: string) => {
    if (confirm("Apakah Anda yakin ingin menghapus akun ini?")) {
      try {
        const response = await fetch(`/api/accounts/${id}`, {
          method: "DELETE",
        })

        if (response.ok) {
          await fetchAccounts()
        }
      } catch (error) {
        console.error("Error deleting account:", error)
      }
    }
  }

  const handleAdminLogin = (credentials: { username: string; password: string }) => {
    // Validate admin credentials using config
    if (validateAdminCredentials(credentials.username, credentials.password)) {
      const adminConfig = getAdminConfig()
      const mockUser: User = {
        id: "1",
        email: adminConfig.email,
        name: adminConfig.name,
        createdAt: "2024-01-01",
        isActive: true,
        role: "admin"
      }
      setCurrentUser(mockUser)
      setIsAuthenticated(true)
      setShowAdminPanel(true)
    } else {
      alert("Invalid credentials")
    }
  }

  const handleAdminLogout = () => {
    setIsAuthenticated(false)
    setCurrentUser(null)
    setShowAdminPanel(false)
  }

  // Calculate summary data
  const summaryData = {
    totalIncome: transactions
      .filter(t => t.type === "INCOME")
      .reduce((sum, t) => sum + t.amount, 0),
    totalExpense: transactions
      .filter(t => t.type === "EXPENSE")
      .reduce((sum, t) => sum + t.amount, 0),
    balance: transactions
      .reduce((sum, t) => sum + (t.type === "INCOME" ? t.amount : -t.amount), 0),
  }

  // Calculate account summary data
  const accountSummary = {
    totalAssets: accounts
      .filter(acc => acc.type === "ASSET")
      .reduce((sum, acc) => sum + acc.balance, 0),
    totalLiabilities: accounts
      .filter(acc => acc.type === "LIABILITY")
      .reduce((sum, acc) => sum + acc.balance, 0),
    totalEquity: accounts
      .filter(acc => acc.type === "EQUITY")
      .reduce((sum, acc) => sum + acc.balance, 0),
    totalRevenue: accounts
      .filter(acc => acc.type === "REVENUE")
      .reduce((sum, acc) => sum + Math.abs(acc.balance), 0),
    totalExpenses: accounts
      .filter(acc => acc.type === "EXPENSE")
      .reduce((sum, acc) => sum + Math.abs(acc.balance), 0),
    totalTaxes: accounts
      .filter(acc => acc.type === "TAX")
      .reduce((sum, acc) => sum + Math.abs(acc.balance), 0),
  }

  const netIncome = accountSummary.totalRevenue - accountSummary.totalExpenses - accountSummary.totalTaxes
  const workingCapital = accountSummary.totalAssets - accountSummary.totalLiabilities

  const recentTransactions = transactions.slice(0, 5)

  if (showAdminPanel) {
    return (
      <AdminPanel
        currentUser={currentUser || undefined}
        onLogin={handleAdminLogin}
        onLogout={handleAdminLogout}
        isAuthenticated={isAuthenticated}
      />
    )
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p>Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground">SISKA</h1>
            <p className="text-muted-foreground mt-2">Sistem Informasi Sederhana Keuangan Akuntansi, Mengelola keuangan UMKM dengan mudah</p>
          </div>
          <div className="flex gap-2">
            <Button 
              variant="outline" 
              onClick={() => setShowPrintDialog(true)}
            >
              <Printer className="w-4 h-4 mr-2" />
              Print Laporan
            </Button>
            <Button 
              variant="outline"
              onClick={() => setShowAdminPanel(true)}
            >
              <Shield className="w-4 h-4 mr-2" />
              Admin
            </Button>
            <TransactionForm onSubmit={handleCreateTransaction} categories={categories} userId={userId} />
          </div>
        </div>

        {/* Print Dialog */}
        {showPrintDialog && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-background rounded-lg p-6 max-w-4xl w-full max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold">Print Laporan Keuangan</h2>
                <Button variant="outline" onClick={() => setShowPrintDialog(false)}>
                  Tutup
                </Button>
              </div>
              <PrintableReport transactions={transactions} />
            </div>
          </div>
        )}

        {/* Account Dialog */}
        {showAccountDialog && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-background rounded-lg p-6 max-w-3xl w-full max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold">Tambah Akun Baru</h2>
                <Button variant="outline" onClick={() => setShowAccountDialog(false)}>
                  Tutup
                </Button>
              </div>
              <AccountForm
                onSubmit={(data) => {
                  handleCreateAccount(data)
                  setShowAccountDialog(false)
                }}
                onCancel={() => setShowAccountDialog(false)}
                parentAccounts={accounts}
                userId={userId}
              />
            </div>
          </div>
        )}

        {/* Main Content */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-9">
            <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
            <TabsTrigger value="transactions">Transaksi</TabsTrigger>
            <TabsTrigger value="accounts">Akun</TabsTrigger>
            <TabsTrigger value="categories">Kategori</TabsTrigger>
            <TabsTrigger value="reports">Laporan</TabsTrigger>
            <TabsTrigger value="tax">Pajak</TabsTrigger>
            <TabsTrigger value="assets">Aset</TabsTrigger>
            <TabsTrigger value="cogs">HPP</TabsTrigger>
            <TabsTrigger value="statements">Neraca</TabsTrigger>
          </TabsList>

          {/* Dashboard Tab */}
          <TabsContent value="dashboard" className="space-y-6">
            {/* Financial Position Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Aset</CardTitle>
                  <Building2 className="h-4 w-4 text-blue-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-blue-600">
                    Rp {accountSummary.totalAssets.toLocaleString("id-ID")}
                  </div>
                  <p className="text-xs text-muted-foreground">Total seluruh aset perusahaan</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Kewajiban</CardTitle>
                  <TrendingDown className="h-4 w-4 text-red-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-red-600">
                    Rp {accountSummary.totalLiabilities.toLocaleString("id-ID")}
                  </div>
                  <p className="text-xs text-muted-foreground">Total seluruh kewajiban</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Ekuitas</CardTitle>
                  <TrendingUp className="h-4 w-4 text-green-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-green-600">
                    Rp {accountSummary.totalEquity.toLocaleString("id-ID")}
                  </div>
                  <p className="text-xs text-muted-foreground">Total modal pemilik</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Modal Kerja</CardTitle>
                  <PiggyBank className="h-4 w-4 text-purple-600" />
                </CardHeader>
                <CardContent>
                  <div className={`text-2xl font-bold ${workingCapital >= 0 ? "text-purple-600" : "text-red-600"}`}>
                    Rp {Math.abs(workingCapital).toLocaleString("id-ID")}
                  </div>
                  <p className="text-xs text-muted-foreground">Aset - Kewajiban</p>
                </CardContent>
              </Card>
            </div>

            {/* Income Statement Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Pendapatan</CardTitle>
                  <TrendingUp className="h-4 w-4 text-emerald-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-emerald-600">
                    Rp {accountSummary.totalRevenue.toLocaleString("id-ID")}
                  </div>
                  <p className="text-xs text-muted-foreground">Total seluruh pendapatan</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Beban</CardTitle>
                  <TrendingDown className="h-4 w-4 text-orange-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-orange-600">
                    Rp {accountSummary.totalExpenses.toLocaleString("id-ID")}
                  </div>
                  <p className="text-xs text-muted-foreground">Total seluruh beban</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Laba Bersih</CardTitle>
                  <DollarSign className="h-4 w-4 text-green-600" />
                </CardHeader>
                <CardContent>
                  <div className={`text-2xl font-bold ${netIncome >= 0 ? "text-green-600" : "text-red-600"}`}>
                    Rp {Math.abs(netIncome).toLocaleString("id-ID")}
                  </div>
                  <p className="text-xs text-muted-foreground">Pendapatan - Beban - Pajak</p>
                </CardContent>
              </Card>
            </div>

            {/* Account Overview */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Distribusi Akun</CardTitle>
                  <CardDescription>Jumlah akun berdasarkan tipe</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {[
                      { type: "ASSET", label: "Aset", count: accounts.filter(a => a.type === "ASSET").length, color: "bg-blue-100 text-blue-800" },
                      { type: "LIABILITY", label: "Kewajiban", count: accounts.filter(a => a.type === "LIABILITY").length, color: "bg-red-100 text-red-800" },
                      { type: "EQUITY", label: "Ekuitas", count: accounts.filter(a => a.type === "EQUITY").length, color: "bg-green-100 text-green-800" },
                      { type: "REVENUE", label: "Pendapatan", count: accounts.filter(a => a.type === "REVENUE").length, color: "bg-emerald-100 text-emerald-800" },
                      { type: "EXPENSE", label: "Beban", count: accounts.filter(a => a.type === "EXPENSE").length, color: "bg-orange-100 text-orange-800" },
                      { type: "TAX", label: "Pajak", count: accounts.filter(a => a.type === "TAX").length, color: "bg-purple-100 text-purple-800" },
                    ].map((item) => (
                      <div key={item.type} className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <Badge className={item.color}>
                            {item.label}
                          </Badge>
                        </div>
                        <span className="font-semibold">{item.count} akun</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Quick Actions</CardTitle>
                  <CardDescription>Akses cepat fitur-fitur utama</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-3">
                    <Button 
                      variant="outline" 
                      className="h-20 flex-col"
                      onClick={() => setActiveTab("transactions")}
                    >
                      <ShoppingCart className="h-6 w-6 mb-2" />
                      <span className="text-sm">Transaksi</span>
                    </Button>
                    <Button 
                      variant="outline" 
                      className="h-20 flex-col"
                      onClick={() => setActiveTab("accounts")}
                    >
                      <Building2 className="h-6 w-6 mb-2" />
                      <span className="text-sm">Akun</span>
                    </Button>
                    <Button 
                      variant="outline" 
                      className="h-20 flex-col"
                      onClick={() => setActiveTab("statements")}
                    >
                      <FileText className="h-6 w-6 mb-2" />
                      <span className="text-sm">Neraca</span>
                    </Button>
                    <Button 
                      variant="outline" 
                      className="h-20 flex-col"
                      onClick={() => setActiveTab("income-statement")}
                    >
                      <TrendingUp className="h-6 w-6 mb-2" />
                      <span className="text-sm">Laba Rugi</span>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Recent Transactions */}
            <Card>
              <CardHeader>
                <CardTitle>Transaksi Terbaru</CardTitle>
                <CardDescription>Daftar transaksi terkini Anda</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {recentTransactions.length > 0 ? recentTransactions.map((transaction) => (
                    <div key={transaction.id} className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="p-2 rounded-full bg-muted">
                          {transaction.type === "INCOME" ? (
                            <DollarSign className="h-4 w-4 text-green-600" />
                          ) : (
                            <ShoppingCart className="h-4 w-4 text-red-600" />
                          )}
                        </div>
                        <div>
                          <p className="font-medium">{transaction.description}</p>
                          <p className="text-sm text-muted-foreground">
                            {new Date(transaction.date).toLocaleDateString("id-ID")}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className={`font-medium ${
                          transaction.type === "INCOME" ? "text-green-600" : "text-red-600"
                        }`}>
                          {transaction.type === "INCOME" ? "+" : "-"}
                          Rp {transaction.amount.toLocaleString("id-ID")}
                        </p>
                        <Badge variant={transaction.type === "INCOME" ? "default" : "secondary"}>
                          {transaction.type === "INCOME" ? "Pemasukan" : "Pengeluaran"}
                        </Badge>
                      </div>
                    </div>
                  )) : (
                    <div className="text-center py-8">
                      <p className="text-muted-foreground">Belum ada transaksi</p>
                    </div>
                  )}
                </div>
                <Separator className="my-4" />
                <Button 
                  variant="outline" 
                  className="w-full"
                  onClick={() => setActiveTab("transactions")}
                >
                  Lihat Semua Transaksi
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Transactions Tab */}
          <TabsContent value="transactions" className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-bold">Manajemen Transaksi</h2>
                <p className="text-muted-foreground">Kelola semua transaksi keuangan Anda</p>
              </div>
              <TransactionForm onSubmit={handleCreateTransaction} categories={categories} userId={userId} />
            </div>
            <TransactionList
              transactions={transactions}
              onEdit={handleEditTransaction}
              onDelete={handleDeleteTransaction}
            />
          </TabsContent>

          {/* Accounts Tab */}
          <TabsContent value="accounts" className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-bold">Manajemen Akun</h2>
                <p className="text-muted-foreground">Kelola akun-akun akuntansi perusahaan</p>
              </div>
              <Button onClick={() => setShowAccountDialog(true)}>
                Tambah Akun
              </Button>
            </div>
            <AccountList
              accounts={accounts}
              onEdit={handleEditAccount}
              onDelete={handleDeleteAccount}
              onCreate={handleCreateAccount}
              userId={userId}
            />
          </TabsContent>

          {/* Categories Tab */}
          <TabsContent value="categories" className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-bold">Manajemen Kategori</h2>
                <p className="text-muted-foreground">Atur kategori untuk mengelompokkan transaksi Anda</p>
              </div>
              <CategoryForm onSubmit={handleCreateCategory} userId={userId} />
            </div>
            <CategoryList
              categories={categories}
              onEdit={handleEditCategory}
              onDelete={handleDeleteCategory}
            />
          </TabsContent>

          {/* Reports Tab */}
          <TabsContent value="reports" className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-bold">Laporan Keuangan</h2>
                <p className="text-muted-foreground">Analisis dan laporan keuangan detail</p>
              </div>
              <Button onClick={() => setShowPrintDialog(true)}>
                <Printer className="w-4 h-4 mr-2" />
                Print Laporan
              </Button>
            </div>
            <FinancialReports transactions={transactions} />
          </TabsContent>

          {/* Tax Report Tab */}
          <TabsContent value="tax" className="space-y-6">
            <TaxReport userId={userId} />
          </TabsContent>

          {/* Assets Tab */}
          <TabsContent value="assets" className="space-y-6">
            <AssetsReport userId={userId} />
          </TabsContent>

          {/* Cost of Goods Sold Tab */}
          <TabsContent value="cogs" className="space-y-6">
            <CostOfGoodsSoldReport userId={userId} />
          </TabsContent>

          {/* Financial Statements Tab */}
          <TabsContent value="statements" className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-bold">Laporan Keuangan Standar</h2>
                <p className="text-muted-foreground">Neraca, Laba Rugi, dan Arus Kas</p>
              </div>
            </div>
            
            {/* Statement Navigation */}
            <div className="flex gap-2 mb-6">
              <Button 
                variant={activeTab === "statements" ? "default" : "outline"}
                onClick={() => setActiveTab("statements")}
              >
                Neraca
              </Button>
              <Button 
                variant="outline"
                onClick={() => setActiveTab("income-statement")}
              >
                Laba Rugi
              </Button>
              <Button 
                variant="outline"
                onClick={() => setActiveTab("cash-flow")}
              >
                Arus Kas
              </Button>
            </div>

            {/* Balance Sheet */}
            <BalanceSheet userId={userId} />
          </TabsContent>

          {/* Income Statement Tab */}
          <TabsContent value="income-statement" className="space-y-6">
            <IncomeStatement userId={userId} />
          </TabsContent>

          {/* Cash Flow Tab */}
          <TabsContent value="cash-flow" className="space-y-6">
            <CashFlowStatement userId={userId} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}