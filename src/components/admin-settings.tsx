"use client"

import React, { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Key, Save, AlertCircle, CheckCircle } from "lucide-react"
import { getAdminConfig, saveAdminConfig, type AdminConfig } from "@/lib/admin-config"
import { useToast } from "@/hooks/use-toast"

interface AdminSettingsProps {
  onConfigUpdate?: () => void
}

export function AdminSettings({ onConfigUpdate }: AdminSettingsProps) {
  const [config, setConfig] = useState<AdminConfig>(getAdminConfig())
  const [currentPassword, setCurrentPassword] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const { toast } = useToast()

  const handleUpdateCredentials = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // Validate current password
    if (currentPassword !== config.password) {
      toast({
        title: "Error",
        description: "Password saat ini tidak valid",
        variant: "destructive",
      })
      return
    }

    // Validate new password
    if (newPassword && newPassword !== confirmPassword) {
      toast({
        title: "Error",
        description: "Password baru tidak cocok",
        variant: "destructive",
      })
      return
    }

    setIsLoading(true)
    
    try {
      const updatedConfig: AdminConfig = {
        ...config,
        password: newPassword || config.password
      }

      saveAdminConfig(updatedConfig)
      setConfig(updatedConfig)
      
      // Clear form
      setCurrentPassword("")
      setNewPassword("")
      setConfirmPassword("")

      toast({
        title: "Berhasil",
        description: "Kredensial admin berhasil diperbarui",
      })

      if (onConfigUpdate) {
        onConfigUpdate()
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Gagal memperbarui kredensial admin",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    
    try {
      saveAdminConfig(config)
      
      toast({
        title: "Berhasil",
        description: "Profil admin berhasil diperbarui",
      })

      if (onConfigUpdate) {
        onConfigUpdate()
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Gagal memperbarui profil admin",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Profile Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Key className="h-5 w-5" />
            Profil Admin
          </CardTitle>
          <CardDescription>
            Kelola informasi profil administrator
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleUpdateProfile} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="username">Username</Label>
                <Input
                  id="username"
                  value={config.username}
                  onChange={(e) => setConfig({ ...config, username: e.target.value })}
                  placeholder="Masukkan username"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={config.email}
                  onChange={(e) => setConfig({ ...config, email: e.target.value })}
                  placeholder="admin@example.com"
                  required
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="name">Nama Lengkap</Label>
              <Input
                id="name"
                value={config.name}
                onChange={(e) => setConfig({ ...config, name: e.target.value })}
                placeholder="Masukkan nama lengkap"
                required
              />
            </div>
            <Button type="submit" disabled={isLoading}>
              <Save className="w-4 h-4 mr-2" />
              {isLoading ? "Menyimpan..." : "Simpan Profil"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Separator />

      {/* Password Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Key className="h-5 w-5" />
            Ubah Password
          </CardTitle>
          <CardDescription>
            Ganti password akses administrator
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleUpdateCredentials} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="currentPassword">Password Saat Ini</Label>
              <Input
                id="currentPassword"
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Masukkan password saat ini"
                required
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="newPassword">Password Baru</Label>
                <Input
                  id="newPassword"
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Masukkan password baru (opsional)"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Konfirmasi Password Baru</Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Konfirmasi password baru"
                />
              </div>
            </div>
            
            {/* Password Requirements */}
            <div className="bg-muted/50 p-4 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <AlertCircle className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">Persyaratan Password:</span>
              </div>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-3 w-3 text-green-600" />
                  Password minimal 4 karakter
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-3 w-3 text-green-600" />
                  Kosongkan jika tidak ingin mengubah password
                </li>
              </ul>
            </div>

            <Button type="submit" disabled={isLoading}>
              <Save className="w-4 h-4 mr-2" />
              {isLoading ? "Memperbarui..." : "Ubah Password"}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Current Configuration */}
      <Card>
        <CardHeader>
          <CardTitle>Informasi Saat Ini</CardTitle>
          <CardDescription>
            Konfigurasi admin yang sedang aktif
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium">Username:</span>
              <Badge variant="secondary">{config.username}</Badge>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium">Email:</span>
              <Badge variant="secondary">{config.email}</Badge>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium">Nama:</span>
              <Badge variant="secondary">{config.name}</Badge>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium">Password:</span>
              <Badge variant="secondary">••••••••</Badge>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}