"use client"

import React, { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Plus, Save, X } from "lucide-react"

interface Account {
  id: string
  code: string
  name: string
  type: "ASSET" | "LIABILITY" | "EQUITY" | "REVENUE" | "EXPENSE" | "TAX"
  description?: string
  balance: number
  parentId?: string
}

interface AccountFormProps {
  onSubmit: (data: Partial<Account>) => void
  onCancel?: () => void
  account?: Account
  parentAccounts?: Account[]
  userId: string
}

const accountTypes = [
  { value: "ASSET", label: "Aset", color: "bg-blue-100 text-blue-800" },
  { value: "LIABILITY", label: "Kewajiban", color: "bg-red-100 text-red-800" },
  { value: "EQUITY", label: "Ekuitas", color: "bg-green-100 text-green-800" },
  { value: "REVENUE", label: "Pendapatan", color: "bg-emerald-100 text-emerald-800" },
  { value: "EXPENSE", label: "Beban", color: "bg-orange-100 text-orange-800" },
  { value: "TAX", label: "Pajak", color: "bg-purple-100 text-purple-800" },
]

export function AccountForm({ onSubmit, onCancel, account, parentAccounts = [], userId }: AccountFormProps) {
  const [formData, setFormData] = useState({
    code: account?.code || "",
    name: account?.name || "",
    type: account?.type || "ASSET",
    description: account?.description || "",
    parentId: account?.parentId || "none",
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit({
      ...formData,
      parentId: formData.parentId === "none" ? undefined : formData.parentId,
      userId,
      balance: account?.balance || 0,
    })
  }

  const getAccountTypeLabel = (type: string) => {
    return accountTypes.find(at => at.value === type)?.label || type
  }

  const getAccountTypeColor = (type: string) => {
    return accountTypes.find(at => at.value === type)?.color || "bg-gray-100 text-gray-800"
  }

  return (
    <Card className="w-full max-w-2xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Plus className="h-5 w-5" />
          {account ? "Edit Akun" : "Tambah Akun Baru"}
        </CardTitle>
        <CardDescription>
          {account 
            ? "Edit informasi akun akuntansi" 
            : "Buat akun akuntansi baru untuk mencatat transaksi"
          }
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="code">Kode Akun</Label>
              <Input
                id="code"
                value={formData.code}
                onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                placeholder="Contoh: 111, 211, 311"
                required
              />
              <p className="text-xs text-muted-foreground">
                Kode unik untuk identifikasi akun
              </p>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="name">Nama Akun</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Contoh: Kas, Piutang Usaha, Modal"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="type">Tipe Akun</Label>
            <Select value={formData.type} onValueChange={(value) => setFormData({ ...formData, type: value as any })}>
              <SelectTrigger>
                <SelectValue placeholder="Pilih tipe akun" />
              </SelectTrigger>
              <SelectContent>
                {accountTypes.map((type) => (
                  <SelectItem key={type.value} value={type.value}>
                    <div className="flex items-center gap-2">
                      <Badge className={type.color}>
                        {type.label}
                      </Badge>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="parentId">Akun Induk (Opsional)</Label>
            <Select value={formData.parentId} onValueChange={(value) => setFormData({ ...formData, parentId: value })}>
              <SelectTrigger>
                <SelectValue placeholder="Pilih akun induk" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Tidak ada akun induk</SelectItem>
                {parentAccounts
                  .filter(acc => acc.id !== account?.id)
                  .map((acc) => (
                    <SelectItem key={acc.id} value={acc.id}>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-sm">{acc.code}</span>
                        <span>{acc.name}</span>
                        <Badge className={getAccountTypeColor(acc.type)}>
                          {getAccountTypeLabel(acc.type)}
                        </Badge>
                      </div>
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">
              Akun induk untuk membuat hierarki akun (contoh: Kas &gt; Kas Bank BCA)
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Deskripsi (Opsional)</Label>
            <Input
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Deskripsi akun..."
            />
          </div>

          <div className="flex gap-2 pt-4">
            <Button type="submit" className="flex-1">
              <Save className="w-4 h-4 mr-2" />
              {account ? "Update Akun" : "Simpan Akun"}
            </Button>
            {onCancel && (
              <Button type="button" variant="outline" onClick={onCancel}>
                <X className="w-4 h-4 mr-2" />
                Batal
              </Button>
            )}
          </div>
        </form>
      </CardContent>
    </Card>
  )
}