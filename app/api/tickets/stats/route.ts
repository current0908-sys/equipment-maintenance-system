import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const total = await prisma.ticket.count()
    const pending = await prisma.ticket.count({
      where: { status: 'PENDING' },
    })
    const inProgress = await prisma.ticket.count({
      where: { status: 'IN_PROGRESS' },
    })
    const resolved = await prisma.ticket.count({
      where: { status: 'RESOLVED' },
    })

    return NextResponse.json({
      total,
      pending,
      inProgress,
      resolved,
    })
  } catch (error) {
    console.error('Error fetching stats:', error)
    return NextResponse.json(
      { error: 'Failed to fetch stats' },
      { status: 500 }
    )
  }
}

