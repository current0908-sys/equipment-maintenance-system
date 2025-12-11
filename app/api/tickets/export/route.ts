import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import ExcelJS from 'exceljs'
import {
  STATUS_LABELS,
  PRIORITY_LABELS,
  EQUIPMENT_TYPE_LABELS,
} from '@/lib/constants'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const status = searchParams.get('status')
    const priority = searchParams.get('priority')

    const where: any = {}
    if (status && status !== 'ALL') {
      where.status = status
    }
    if (priority && priority !== 'ALL') {
      where.priority = priority
    }

    const tickets = await prisma.ticket.findMany({
      where,
      orderBy: {
        createdAt: 'desc',
      },
    })

    // 建立 Excel 工作簿
    const workbook = new ExcelJS.Workbook()
    const worksheet = workbook.addWorksheet('故障回報單')

    // 設定欄位標題
    worksheet.columns = [
      { header: '編號', key: 'id', width: 10 },
      { header: '建立時間', key: 'createdAt', width: 20 },
      { header: '狀態', key: 'status', width: 12 },
      { header: '優先級', key: 'priority', width: 12 },
      { header: '位置', key: 'location', width: 30 },
      { header: '設備類型', key: 'equipmentType', width: 25 },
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
    tickets.forEach((ticket) => {
      const createdAt = new Date(ticket.createdAt)
      const formattedDate = `${createdAt.getFullYear()}/${String(
        createdAt.getMonth() + 1
      ).padStart(2, '0')}/${String(createdAt.getDate()).padStart(2, '0')} ${String(
        createdAt.getHours()
      ).padStart(2, '0')}:${String(createdAt.getMinutes()).padStart(2, '0')}`

      worksheet.addRow({
        id: ticket.id,
        createdAt: formattedDate,
        status: STATUS_LABELS[ticket.status] || ticket.status,
        priority: PRIORITY_LABELS[ticket.priority] || ticket.priority,
        location: ticket.location,
        equipmentType:
          EQUIPMENT_TYPE_LABELS[ticket.equipmentType] || ticket.equipmentType,
        reporterName: ticket.reporterName,
        description: ticket.description,
      })
    })

    // 產生 Excel 檔案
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

