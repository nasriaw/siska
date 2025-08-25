"use client"

import React, { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { 
  Edit, 
  Trash2, 
  Plus, 
  Search, 
  Filter,
  ChevronDown,
  ChevronRight,
  Building2,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Receipt,
  Calculator,
  Shield
} from "lucide-react"
import { AccountForm } from "./account-form"

interface Account {
  id: string
  code: string
  name: string
  type: "ASSET" | "LIABILITY" | "EQUITY" | "REVENUE" | "EXPENSE" | "TAX"
  description?: string
  balance: number
  parentId?: string
  children?: Account[]
}

interface AccountListProps {
  accounts: Account[]
  onEdit: (account: Account) => void
  onDelete: (id: string) => void
  onCreate: (data: any) => void
  userId: string
}

const accountTypeIcons = {
  ASSET: Building2,
  LIABILITY: Shield,
  EQUITY: TrendingUp,
  REVENUE: DollarSign,
  EXPENSE: TrendingDown,
  TAX: Calculator,
}

const accountTypeColors = {
  ASSET: "bg-blue-100 text-blue-800",
  LIABILITY: "bg-red-100 text-red-800",
  EQUITY: "bg-green-100 text-green-800",
  REVENUE: "bg-emerald-100 text-emerald-800",
  EXPENSE: "bg-orange-100 text-orange-800",
  TAX: "bg-purple-100 text-purple-800",
}

const accountTypeLabels = {
  ASSET: "Aset",
  LIABILITY: "Kewajiban",
  EQUITY: "Ekuitas",
  REVENUE: "Pendapatan",
  EXPENSE: "Beban",
  TAX: "Pajak",
}

export function AccountList({ accounts, onEdit, onDelete, onCreate, userId }: AccountListProps) {
  const [searchTerm, setSearchTerm] = useState("")
  const [filterType, setFilterType] = useState<string>("ALL")
  const [expandedAccounts, setExpandedAccounts] = useState<Set<string>>(new Set())
  const [showCreateDialog, setShowCreateDialog] = useState(false)

  // Build account hierarchy
  const buildHierarchy = (accounts: Account[]): Account[] => {
    const accountMap = new Map<string, Account>()
    const rootAccounts: Account[] = []

    // Create map and find root accounts
    accounts.forEach(account => {
      accountMap.set(account.id, { ...account, children: [] })
    })

    // Build hierarchy
    accounts.forEach(account => {
      const accountWithChildren = accountMap.get(account.id)!
      if (account.parentId) {
        const parent = accountMap.get(account.parentId)
        if (parent) {
          parent.children!.push(accountWithChildren)
        } else {
          rootAccounts.push(accountWithChildren)
        }
      } else {
        rootAccounts.push(accountWithChildren)
      }
    })

    return rootAccounts
  }

  // Filter accounts
  const filteredAccounts = accounts.filter(account => {
    const matchesSearch = account.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         account.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (account.description && account.description.toLowerCase().includes(searchTerm.toLowerCase()))
    const matchesType = filterType === "ALL" || account.type === filterType
    return matchesSearch && matchesType
  })

  const hierarchicalAccounts = buildHierarchy(filteredAccounts)

  const toggleExpanded = (accountId: string) => {
    const newExpanded = new Set(expandedAccounts)
    if (newExpanded.has(accountId)) {
      newExpanded.delete(accountId)
    } else {
      newExpanded.add(accountId)
    }
    setExpandedAccounts(newExpanded)
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount)
  }

  const renderAccountRow = (account: Account, level = 0) => {
    const Icon = accountTypeIcons[account.type]
    const hasChildren = account.children && account.children.length > 0
    const isExpanded = expandedAccounts.has(account.id)

    return (
      <div key={account.id}>
        <div className={`flex items-center justify-between p-4 border-b hover:bg-muted/50 transition-colors ${
          level > 0 ? 'ml-6' : ''
        }`}>
          <div className="flex items-center space-x-4 flex-1">
            <div className="flex items-center space-x-2">
              {hasChildren && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => toggleExpanded(account.id)}
                  className="h-6 w-6 p-0"
                >
                  {isExpanded ? (
                    <ChevronDown className="h-4 w-4" />
                  ) : (
                    <ChevronRight className="h-4 w-4" />
                  )}
                </Button>
              )}
              <Icon className="h-5 w-5 text-muted-foreground" />
            </div>
            
            <div className="flex-1">
              <div className="flex items-center space-x-3">
                <span className="font-mono text-sm font-medium">{account.code}</span>
                <span className="font-medium">{account.name}</span>
                <Badge className={accountTypeColors[account.type]}>
                  {accountTypeLabels[account.type]}
                </Badge>
              </div>
              {account.description && (
                <p className="text-sm text-muted-foreground mt-1">{account.description}</p>
              )}
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <div className="text-right">
              <div className={`font-semibold ${
                account.type === 'ASSET' || account.type === 'EXPENSE' 
                  ? 'text-blue-600' 
                  : account.type === 'REVENUE' || account.type === 'EQUITY'
                  ? 'text-green-600'
                  : 'text-red-600'
              }`}>
                {formatCurrency(account.balance)}
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onEdit(account)}
              >
                <Edit className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  if (confirm(`Apakah Anda yakin ingin menghapus akun "${account.name}"?`)) {
                    onDelete(account.id)
                  }
                }}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>

        {hasChildren && isExpanded && (
          <div className="bg-muted/20">
            {account.children!.map(child => renderAccountRow(child, level + 1))}
          </div>
        )}
      </div>
    )
  }

  const totalBalanceByType = (type: string) => {
    return accounts
      .filter(acc => acc.type === type)
      .reduce((sum, acc) => sum + acc.balance, 0)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Manajemen Akun</h2>
          <p className="text-muted-foreground">Kelola akun-akun akuntansi perusahaan Anda</p>
        </div>
        <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Tambah Akun
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-3xl">
            <DialogHeader>
              <DialogTitle>Tambah Akun Baru</DialogTitle>
              <DialogDescription>
                Buat akun akuntansi baru untuk mencatat transaksi keuangan
              </DialogDescription>
            </DialogHeader>
            <AccountForm
              onSubmit={(data) => {
                onCreate(data)
                setShowCreateDialog(false)
              }}
              onCancel={() => setShowCreateDialog(false)}
              parentAccounts={accounts}
              userId={userId}
            />
          </DialogContent>
        </Dialog>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {Object.entries(accountTypeLabels).map(([type, label]) => (
          <Card key={type}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{label}</CardTitle>
              {React.createElement(accountTypeIcons[type as keyof typeof accountTypeIcons], { 
                className: "h-4 w-4 text-muted-foreground" 
              })}
            </CardHeader>
            <CardContent>
              <div className={`text-lg font-bold ${
                type === 'ASSET' || type === 'EXPENSE' 
                  ? 'text-blue-600' 
                  : type === 'REVENUE' || type === 'EQUITY'
                  ? 'text-green-600'
                  : 'text-red-600'
              }`}>
                {formatCurrency(totalBalanceByType(type))}
              </div>
              <p className="text-xs text-muted-foreground">
                {accounts.filter(acc => acc.type === type).length} akun
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Filter & Pencarian
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Cari akun berdasarkan nama, kode, atau deskripsi..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={filterType} onValueChange={setFilterType}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue placeholder="Filter tipe" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">Semua Tipe</SelectItem>
                {Object.entries(accountTypeLabels).map(([type, label]) => (
                  <SelectItem key={type} value={type}>
                    <div className="flex items-center gap-2">
                      <Badge className={accountTypeColors[type as keyof typeof accountTypeColors]}>
                        {label}
                      </Badge>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Account List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Receipt className="h-5 w-5" />
            Daftar Akun
          </CardTitle>
          <CardDescription>
            Hierarki akun akuntansi perusahaan ({filteredAccounts.length} akun)
          </CardDescription>
        </CardHeader>
        <CardContent>
          {hierarchicalAccounts.length > 0 ? (
            <div className="border rounded-lg">
              {hierarchicalAccounts.map(account => renderAccountRow(account))}
            </div>
          ) : (
            <div className="text-center py-8">
              <Receipt className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">
                {searchTerm || filterType !== "ALL" 
                  ? "Tidak ada akun yang cocok dengan filter" 
                  : "Belum ada akun yang dibuat"
                }
              </p>
              {(!searchTerm && filterType === "ALL") && (
                <Button className="mt-4" onClick={() => setShowCreateDialog(true)}>
                  <Plus className="w-4 h-4 mr-2" />
                  Buat Akun Pertama
                </Button>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}