import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId')
    const type = searchParams.get('type')

    if (!userId) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 })
    }

    const whereClause: any = { userId }
    if (type && type !== 'ALL') {
      whereClause.type = type
    }

    const accounts = await db.account.findMany({
      where: whereClause,
      include: {
        children: true,
        _count: {
          select: {
            debitEntries: true,
            creditEntries: true,
          }
        }
      },
      orderBy: [
        { type: 'asc' },
        { code: 'asc' }
      ]
    })

    return NextResponse.json(accounts)
  } catch (error) {
    console.error('Error fetching accounts:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { code, name, type, description, parentId, userId } = body

    if (!code || !name || !type || !userId) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    // Check if account code already exists
    const existingAccount = await db.account.findUnique({
      where: { code }
    })

    if (existingAccount) {
      return NextResponse.json({ error: 'Account code already exists' }, { status: 400 })
    }

    // Validate parent account if provided
    if (parentId) {
      const parentAccount = await db.account.findUnique({
        where: { id: parentId }
      })

      if (!parentAccount) {
        return NextResponse.json({ error: 'Parent account not found' }, { status: 404 })
      }
    }

    const account = await db.account.create({
      data: {
        code,
        name,
        type,
        description,
        parentId: parentId || null,
        userId,
        balance: 0
      },
      include: {
        parent: true,
        children: true
      }
    })

    return NextResponse.json(account, { status: 201 })
  } catch (error) {
    console.error('Error creating account:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}