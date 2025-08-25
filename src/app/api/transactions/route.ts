import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"
import { z } from "zod"

const createTransactionSchema = z.object({
  amount: z.number().positive("Amount must be positive"),
  description: z.string().optional(),
  type: z.enum(["INCOME", "EXPENSE"]),
  categoryId: z.string().optional(),
  userId: z.string(),
  date: z.string().optional(),
})

const updateTransactionSchema = z.object({
  amount: z.number().positive("Amount must be positive").optional(),
  description: z.string().optional(),
  type: z.enum(["INCOME", "EXPENSE"]).optional(),
  categoryId: z.string().optional(),
  date: z.string().optional(),
})

// GET /api/transactions - Get all transactions
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get("userId")
    
    if (!userId) {
      return NextResponse.json({ error: "User ID is required" }, { status: 400 })
    }

    const transactions = await db.transaction.findMany({
      where: { userId },
      include: {
        category: true,
      },
      orderBy: { date: "desc" },
    })

    return NextResponse.json(transactions)
  } catch (error) {
    console.error("Error fetching transactions:", error)
    return NextResponse.json({ error: "Failed to fetch transactions" }, { status: 500 })
  }
}

// POST /api/transactions - Create new transaction
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validatedData = createTransactionSchema.parse(body)

    const transaction = await db.transaction.create({
      data: {
        amount: validatedData.amount,
        description: validatedData.description,
        type: validatedData.type,
        categoryId: validatedData.categoryId,
        userId: validatedData.userId,
        date: validatedData.date ? new Date(validatedData.date) : new Date(),
      },
      include: {
        category: true,
      },
    })

    return NextResponse.json(transaction, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Validation failed", details: error.errors }, { status: 400 })
    }
    console.error("Error creating transaction:", error)
    return NextResponse.json({ error: "Failed to create transaction" }, { status: 500 })
  }
}