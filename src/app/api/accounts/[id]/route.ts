import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const account = await db.account.findUnique({
      where: { id: params.id },
      include: {
        parent: true,
        children: true,
        debitEntries: {
          include: {
            creditAccount: true,
            transaction: true
          }
        },
        creditEntries: {
          include: {
            debitAccount: true,
            transaction: true
          }
        }
      }
    })

    if (!account) {
      return NextResponse.json({ error: 'Account not found' }, { status: 404 })
    }

    return NextResponse.json(account)
  } catch (error) {
    console.error('Error fetching account:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await request.json()
    const { code, name, type, description, parentId } = body

    // Check if account exists
    const existingAccount = await db.account.findUnique({
      where: { id: params.id }
    })

    if (!existingAccount) {
      return NextResponse.json({ error: 'Account not found' }, { status: 404 })
    }

    // Check if new code conflicts with existing accounts
    if (code && code !== existingAccount.code) {
      const codeConflict = await db.account.findUnique({
        where: { code }
      })

      if (codeConflict) {
        return NextResponse.json({ error: 'Account code already exists' }, { status: 400 })
      }
    }

    // Validate parent account if provided
    if (parentId) {
      if (parentId === params.id) {
        return NextResponse.json({ error: 'Account cannot be its own parent' }, { status: 400 })
      }

      const parentAccount = await db.account.findUnique({
        where: { id: parentId }
      })

      if (!parentAccount) {
        return NextResponse.json({ error: 'Parent account not found' }, { status: 404 })
      }
    }

    const account = await db.account.update({
      where: { id: params.id },
      data: {
        ...(code && { code }),
        ...(name && { name }),
        ...(type && { type }),
        ...(description !== undefined && { description }),
        ...(parentId !== undefined && { parentId: parentId || null })
      },
      include: {
        parent: true,
        children: true
      }
    })

    return NextResponse.json(account)
  } catch (error) {
    console.error('Error updating account:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    // Check if account exists
    const existingAccount = await db.account.findUnique({
      where: { id: params.id },
      include: {
        children: true,
        debitEntries: true,
        creditEntries: true
      }
    })

    if (!existingAccount) {
      return NextResponse.json({ error: 'Account not found' }, { status: 404 })
    }

    // Check if account has children or journal entries
    if (existingAccount.children.length > 0) {
      return NextResponse.json({ 
        error: 'Cannot delete account with child accounts' 
      }, { status: 400 })
    }

    if (existingAccount.debitEntries.length > 0 || existingAccount.creditEntries.length > 0) {
      return NextResponse.json({ 
        error: 'Cannot delete account with existing journal entries' 
      }, { status: 400 })
    }

    await db.account.delete({
      where: { id: params.id }
    })

    return NextResponse.json({ message: 'Account deleted successfully' })
  } catch (error) {
    console.error('Error deleting account:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}