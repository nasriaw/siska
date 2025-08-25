"use client"

import React from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Printer, Download, FileText, Table } from "lucide-react"
import { format } from "date-fns"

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

interface PrintableReportProps {
  transactions: Transaction[]
  startDate?: string
  endDate?: string
}

export function PrintableReport({ transactions, startDate, endDate }: PrintableReportProps) {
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
      if (!acc[categoryName]) {
        acc[categoryName] = 0
      }
      acc[categoryName] += t.amount
      return acc
    }, {} as Record<string, number>)

  const expenseByCategory = transactions
    .filter(t => t.type === "EXPENSE" && t.category)
    .reduce((acc, t) => {
      const categoryName = t.category!.name
      if (!acc[categoryName]) {
        acc[categoryName] = 0
      }
      acc[categoryName] += t.amount
      return acc
    }, {} as Record<string, number>)

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount)
  }

  const formatDate = (dateString: string) => {
    return format(new Date(dateString), "dd/MM/yyyy")
  }

  const handlePrint = () => {
    window.print()
  }

  const handleExportPDF = () => {
    // This would typically use a library like jsPDF or puppeteer
    // For now, we'll create a simple HTML export
    const printContent = document.getElementById("printable-report")
    if (printContent) {
      const printWindow = window.open("", "_blank")
      if (printWindow) {
        printWindow.document.write(`
          <!DOCTYPE html>
          <html>
            <head>
              <title>Laporan Keuangan</title>
              <style>
                body { font-family: Arial, sans-serif; margin: 20px; }
                .header { text-align: center; margin-bottom: 30px; }
                .summary { display: flex; justify-content: space-between; margin-bottom: 30px; }
                .summary-card { border: 1px solid #ddd; padding: 15px; border-radius: 5px; min-width: 200px; }
                .income { color: #059669; }
                .expense { color: #dc2626; }
                .balance { color: #2563eb; }
                table { width: 100%; border-collapse: collapse; margin-top: 20px; }
                th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
                th { background-color: #f5f5f5; }
                .text-right { text-align: right; }
                @media print {
                  .no-print { display: none; }
                }
              </style>
            </head>
            <body>
              ${printContent.innerHTML}
            </body>
          </html>
        `)
        printWindow.document.close()
        printWindow.print()
      }
    }
  }

  

  return (
    <div className="space-y-6">
      {/* Print Controls */}
      <div className="flex justify-end space-x-2 no-print">
        <Button onClick={handlePrint} variant="outline">
          <Printer className="w-4 h-4 mr-2" />
          Print
        </Button>
        <Button onClick={handleExportPDF} variant="outline">
          <Download className="w-4 h-4 mr-2" />
          Export PDF
        </Button>
      </div>

      {/* Printable Content */}
      <div id="printable-report" className="space-y-6">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-2xl font-bold">LAPORAN KEUANGAN</h1>
          <p className="text-muted-foreground">
            {startDate && endDate 
              ? `Periode: ${formatDate(startDate)} - ${formatDate(endDate)}`
              : `Periode: Semua Data`
            }
          </p>
          <p className="text-sm text-muted-foreground">
            Dicetak pada: {format(new Date(), "dd/MM/yyyy HH:mm")}
          </p>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="border-2">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Total Pemasukan</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600 income">
                {formatCurrency(totalIncome)}
              </div>
            </CardContent>
          </Card>

          <Card className="border-2">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Total Pengeluaran</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600 expense">
                {formatCurrency(totalExpense)}
              </div>
            </CardContent>
          </Card>

          <Card className="border-2">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Saldo Bersih</CardTitle>
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${balance >= 0 ? "text-blue-600 balance" : "text-red-600"}`}>
                {formatCurrency(Math.abs(balance))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Category Breakdown */}
        <Card className="border-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Table className="h-5 w-5" />
              Rekapitulasi per Kategori
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Income Categories */}
              <div>
                <h4 className="font-semibold mb-3 text-green-600">Pemasukan per Kategori</h4>
                <div className="space-y-2">
                  {Object.entries(incomeByCategory)
                    .sort(([,a], [,b]) => b - a)
                    .map(([category, amount]) => (
                      <div key={category} className="flex justify-between">
                        <span>{category}</span>
                        <span className="font-semibold">{formatCurrency(amount)}</span>
                      </div>
                    ))}
                </div>
              </div>

              {/* Expense Categories */}
              <div>
                <h4 className="font-semibold mb-3 text-red-600">Pengeluaran per Kategori</h4>
                <div className="space-y-2">
                  {Object.entries(expenseByCategory)
                    .sort(([,a], [,b]) => b - a)
                    .map(([category, amount]) => (
                      <div key={category} className="flex justify-between">
                        <span>{category}</span>
                        <span className="font-semibold">{formatCurrency(amount)}</span>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Detailed Transactions */}
        <Card className="border-2">
          <CardHeader>
            <CardTitle>Detail Transaksi</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse border border-gray-300">
                <thead>
                  <tr className="bg-gray-50">
                    <th className="border border-gray-300 px-4 py-2 text-left">Tanggal</th>
                    <th className="border border-gray-300 px-4 py-2 text-left">Deskripsi</th>
                    <th className="border border-gray-300 px-4 py-2 text-left">Kategori</th>
                    <th className="border border-gray-300 px-4 py-2 text-left">Tipe</th>
                    <th className="border border-gray-300 px-4 py-2 text-right">Jumlah</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions
                    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                    .map((transaction) => (
                      <tr key={transaction.id}>
                        <td className="border border-gray-300 px-4 py-2">
                          {formatDate(transaction.date)}
                        </td>
                        <td className="border border-gray-300 px-4 py-2">
                          {transaction.description}
                        </td>
                        <td className="border border-gray-300 px-4 py-2">
                          {transaction.category?.name || "-"}
                        </td>
                        <td className="border border-gray-300 px-4 py-2">
                          <Badge variant={transaction.type === "INCOME" ? "default" : "secondary"}>
                            {transaction.type === "INCOME" ? "Pemasukan" : "Pengeluaran"}
                          </Badge>
                        </td>
                        <td className={`border border-gray-300 px-4 py-2 text-right font-semibold ${
                          transaction.type === "INCOME" ? "text-green-600" : "text-red-600"
                        }`}>
                          {transaction.type === "INCOME" ? "+" : "-"}
                          {formatCurrency(transaction.amount)}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Footer */}
        <div className="text-center text-sm text-muted-foreground">
          <Separator className="my-4" />
          <p>Dibuat oleh Aplikasi Akuntansi Sederhana</p>
        </div>
      </div>
    </div>
  )
}