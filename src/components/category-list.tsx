"use client"

import React from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Edit, Trash2, Folder } from "lucide-react"

interface Category {
  id: string
  name: string
  type: "INCOME" | "EXPENSE"
  description?: string
  color?: string
}

interface CategoryListProps {
  categories: Category[]
  onEdit: (category: Category) => void
  onDelete: (id: string) => void
}

export function CategoryList({ categories, onEdit, onDelete }: CategoryListProps) {
  const incomeCategories = categories.filter(cat => cat.type === "INCOME")
  const expenseCategories = categories.filter(cat => cat.type === "EXPENSE")

  const CategorySection = ({ title, categories }: { title: string; categories: Category[] }) => (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold">{title}</h3>
      {categories.length === 0 ? (
        <div className="text-center py-8 border-2 border-dashed border-muted-foreground/25 rounded-lg">
          <Folder className="mx-auto h-8 w-8 text-muted-foreground mb-2" />
          <p className="text-muted-foreground">Belum ada kategori</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {categories.map((category) => (
            <Card key={category.id} className="relative group">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    {category.color && (
                      <div
                        className="w-4 h-4 rounded-full"
                        style={{ backgroundColor: category.color }}
                      />
                    )}
                    <CardTitle className="text-base">{category.name}</CardTitle>
                  </div>
                  <Badge variant={category.type === "INCOME" ? "default" : "secondary"}>
                    {category.type === "INCOME" ? "Pemasukan" : "Pengeluaran"}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                {category.description && (
                  <CardDescription className="text-sm mb-4">
                    {category.description}
                  </CardDescription>
                )}
                <div className="flex justify-end space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onEdit(category)}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onDelete(category.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )

  if (categories.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Daftar Kategori</CardTitle>
          <CardDescription>Belum ada kategori yang dibuat</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <Folder className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-muted-foreground">Mulai tambahkan kategori pertama Anda</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-8">
      <Card>
        <CardHeader>
          <CardTitle>Daftar Kategori</CardTitle>
          <CardDescription>
            Kelola kategori untuk mengelompokkan transaksi Anda
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-8">
          <CategorySection title="Kategori Pemasukan" categories={incomeCategories} />
          <CategorySection title="Kategori Pengeluaran" categories={expenseCategories} />
        </CardContent>
      </Card>
    </div>
  )
}