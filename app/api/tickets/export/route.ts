import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import ExcelJS from "exceljs";
import { EQUIPMENT_TYPE_MAP, STATUS_MAP, PRIORITY_MAP } from "@/lib/constants";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const status = searchParams.get("status");
    const priority = searchParams.get("priority");

    const where: any = {};

    if (status && status !== "ALL") {
      where.status = status;
    }

    if (priority && priority !== "ALL") {
      where.priority = priority;
    }

    const tickets = await prisma.ticket.findMany({
      where,
      orderBy: {
        createdAt: "desc",
      },
    });

    // 建立 Excel 工作簿
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("故障單列表");

    // 設定欄位標題
    worksheet.columns = [
      { header: "編號", key: "id", width: 10 },
      { header: "建立時間", key: "createdAt", width: 20 },
      { header: "狀態", key: "status", width: 12 },
      { header: "優先級", key: "priority", width: 12 },
      { header: "位置", key: "location", width: 30 },
      { header: "設備類型", key: "equipmentType", width: 30 },
      { header: "報告人", key: "reporterName", width: 15 },
      { header: "故障說明", key: "description", width: 50 },
    ];

    // 設定標題列樣式
    worksheet.getRow(1).font = { bold: true };
    worksheet.getRow(1).fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FFE0E0E0" },
    };

    // 填入資料
    tickets.forEach((ticket) => {
      worksheet.addRow({
        id: ticket.id,
        createdAt: new Date(ticket.createdAt).toLocaleString("zh-TW", {
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
          hour: "2-digit",
          minute: "2-digit",
        }),
        status: STATUS_MAP[ticket.status] || ticket.status,
        priority: PRIORITY_MAP[ticket.priority] || ticket.priority,
        location: ticket.location,
        equipmentType:
          EQUIPMENT_TYPE_MAP[ticket.equipmentType] || ticket.equipmentType,
        reporterName: ticket.reporterName,
        description: ticket.description,
      });
    });

    // 產生檔案名稱
    const now = new Date();
    const timestamp = now.toISOString().replace(/[:.]/g, "-").slice(0, 16);
    const filename = `tickets-${timestamp}.xlsx`;

    // 產生 buffer
    const buffer = await workbook.xlsx.writeBuffer();

    // 回傳檔案
    return new NextResponse(buffer, {
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="${encodeURIComponent(filename)}"`,
      },
    });
  } catch (error) {
    console.error("Error exporting tickets:", error);
    return NextResponse.json(
      { error: "Failed to export tickets" },
      { status: 500 }
    );
  }
}

