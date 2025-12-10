import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { TicketStatus, TicketPriority } from '@/lib/types'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const status = searchParams.get('status')
    const priority = searchParams.get('priority')

    const where: any = {}

    if (status && status !== 'ALL' && ['PENDING', 'IN_PROGRESS', 'RESOLVED'].includes(status)) {
      where.status = status as TicketStatus
    }

    if (priority && priority !== 'ALL' && ['LOW', 'MEDIUM', 'HIGH'].includes(priority)) {
      where.priority = priority as TicketPriority
    }

    const tickets = await prisma.ticket.findMany({
      where,
      orderBy: {
        createdAt: 'desc',
      },
    })

    return NextResponse.json(tickets)
  } catch (error) {
    console.error('Error fetching tickets:', error)
    return NextResponse.json(
      { error: 'Failed to fetch tickets' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      location,
      equipmentType,
      reporterName,
      description,
      priority = 'MEDIUM',
      imageUrls = [],
    } = body

    if (!location || !equipmentType || !reporterName || !description) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    const ticket = await prisma.ticket.create({
      data: {
        location,
        equipmentType,
        reporterName,
        description,
        priority,
        status: 'PENDING',
        imageUrls: imageUrls.length > 0 ? imageUrls : null,
      },
    })

    return NextResponse.json(ticket, { status: 201 })
  } catch (error) {
    console.error('Error creating ticket:', error)
    return NextResponse.json(
      { error: 'Failed to create ticket' },
      { status: 500 }
    )
  }
}

