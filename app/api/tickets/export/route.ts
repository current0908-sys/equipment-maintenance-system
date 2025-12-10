import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import ExcelJS from 'exceljs'
import { TicketStatus, TicketPriority } from '@prisma/client'
import { STATUS_LABELS, PRIORITY_LABELS } from '@/lib/constants'
import { EQUIPMENT_OPTIONS } from '@/lib/constants'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const status = searchParams.get('status')
    const priority = searchParams.get('priority')

    const where: any = {}

    if (status && status !== 'ALL') {
      where.status = status as TicketStatus
    }

    if (priority && priority !== 'ALL') {
      where.priority = priority as TicketPriority
    }

    const tickets = await prisma.ticket.findMany({
      where,
      orderBy: {
        createdAt: 'desc',
      },
    })

    const workbook = new ExcelJS.Workbook()
    const worksheet = workbook.addWorksheet('故障回報清單')

    // 設定欄位標題
    worksheet.columns = [
      { header: '編號', key: 'id', width: 10 },
      { header: '建立時間', key: 'createdAt', width: 20 },
      { header: '狀態', key: 'status', width: 12 },
      { header: '優先級', key: 'priority', width: 12 },
      { header: '位置', key: 'location', width: 20 },
      { header: '設備類型', key: 'equipmentType', width: 25 },
      { header: '報告人', key: 'reporterName', width: 15 },
      { header: '故障說明', key: 'description', width: 50 },
    ]

    // 設定標題樣式
    worksheet.getRow(1).font = { bold: true }
    worksheet.getRow(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFE0E0E0' },
    }

    // 填入資料
    tickets.forEach((ticket) => {
      const equipmentLabel =
        EQUIPMENT_OPTIONS.find((opt) => opt.value === ticket.equipmentType)
          ?.label || ticket.equipmentType

      worksheet.addRow({
        id: ticket.id,
        createdAt: new Date(ticket.createdAt).toLocaleString('zh-TW', {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit',
        }),
        status: STATUS_LABELS[ticket.status],
        priority: PRIORITY_LABELS[ticket.priority],
        location: ticket.location,
        equipmentType: equipmentLabel,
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
        'Content-Type':
          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename="${filename}"`,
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

