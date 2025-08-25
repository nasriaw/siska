import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId')
    const accountId = searchParams.get('accountId')
    const startDate = searchParams.get('startDate')
    const endDate = searchParams.get('endDate')

    if (!userId) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 })
    }

    const whereClause: any = { userId }
    
    if (accountId) {
      whereClause.OR = [
        { debitAccountId: accountId },
        { creditAccountId: accountId }
      ]
    }

    if (startDate) {
      whereClause.date = { gte: new Date(startDate) }
    }

    if (endDate) {
      whereClause.date = { 
        ...whereClause.date,
        lte: new Date(endDate) 
      }
    }

    const journalEntries = await db.journalEntry.findMany({
      where: whereClause,
      include: {
        debitAccount: true,
        creditAccount: true,
        transaction: true
      },
      orderBy: { date: 'desc' }
    })

    return NextResponse.json(journalEntries)
  } catch (error) {
    console.error('Error fetching journal entries:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { description, amount, debitAccountId, creditAccountId, date, transactionId, userId } = body

    if (!amount || !debitAccountId || !creditAccountId || !userId) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    // Validate accounts exist and belong to user
    const [debitAccount, creditAccount] = await Promise.all([
      db.account.findUnique({ where: { id: debitAccountId } }),
      db.account.findUnique({ where: { id: creditAccountId } })
    ])

    if (!debitAccount || !creditAccount) {
      return NextResponse.json({ error: 'One or both accounts not found' }, { status: 404 })
    }

    if (debitAccount.userId !== userId || creditAccount.userId !== userId) {
      return NextResponse.json({ error: 'Accounts do not belong to user' }, { status: 403 })
    }

    // Create journal entry
    const journalEntry = await db.journalEntry.create({
      data: {
        description,
        amount: parseFloat(amount),
        date: date ? new Date(date) : new Date(),
        debitAccountId,
        creditAccountId,
        transactionId,
        userId
      },
      include: {
        debitAccount: true,
        creditAccount: true,
        transaction: true
      }
    })

    // Update account balances
    await Promise.all([
      db.account.update({
        where: { id: debitAccountId },
        data: { balance: debitAccount.balance + parseFloat(amount) }
      }),
      db.account.update({
        where: { id: creditAccountId },
        data: { balance: creditAccount.balance - parseFloat(amount) }
      })
    ])

    return NextResponse.json(journalEntry, { status: 201 })
  } catch (error) {
    console.error('Error creating journal entry:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}