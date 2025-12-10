import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import ExcelJS from 'exceljs'
import { TicketStatus, TicketPriority } from '@/lib/types'
import { getEquipmentTypeLabel, getStatusLabel, getPriorityLabel } from '@/lib/constants'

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

    const workbook = new ExcelJS.Workbook()
    const worksheet = workbook.addWorksheet('故障單')

    // 設定欄位
    worksheet.columns = [
      { header: '編號', key: 'id', width: 10 },
      { header: '建立時間', key: 'createdAt', width: 20 },
      { header: '狀態', key: 'status', width: 12 },
      { header: '優先級', key: 'priority', width: 12 },
      { header: '位置', key: 'location', width: 30 },
      { header: '設備類型', key: 'equipmentType', width: 30 },
      { header: '報告人', key: 'reporterName', width: 15 },
      { header: '故障說明', key: 'description', width: 50 },
    ]

    // 設定標題列樣式
    worksheet.getRow(1).font = { bold: true }
    worksheet.getRow(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFE0E0E0' },
    }

    // 填入資料
    tickets.forEach((ticket: any) => {
      worksheet.addRow({
        id: ticket.id,
        createdAt: new Date(ticket.createdAt).toLocaleString('zh-TW', {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit',
        }),
        status: getStatusLabel(ticket.status),
        priority: getPriorityLabel(ticket.priority),
        location: ticket.location,
        equipmentType: getEquipmentTypeLabel(ticket.equipmentType),
        reporterName: ticket.reporterName,
        description: ticket.description,
      })
    })

    // 產生 buffer
    const buffer = await workbook.xlsx.writeBuffer()

    // 產生檔名
    const now = new Date()
    const filename = `tickets-${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}-${String(now.getHours()).padStart(2, '0')}${String(now.getMinutes()).padStart(2, '0')}.xlsx`

    return new NextResponse(buffer, {
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename="${encodeURIComponent(filename)}"`,
      },
    })
  } catch (error) {
    console.error('Error exporting tickets:', error)
    return NextResponse.json(
      { error: 'Failed to export tickets' },
      { status: 500 }
    )
  }
}

