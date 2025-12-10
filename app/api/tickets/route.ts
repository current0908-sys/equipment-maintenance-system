import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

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

    // 解析 imageUrls JSON 字串為陣列
    const ticketsWithParsedImages = tickets.map((ticket) => ({
      ...ticket,
      imageUrls: ticket.imageUrls ? JSON.parse(ticket.imageUrls) : null,
    }));

    return NextResponse.json(ticketsWithParsedImages);
  } catch (error) {
    console.error("Error fetching tickets:", error);
    return NextResponse.json(
      { error: "Failed to fetch tickets" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      location,
      equipmentType,
      reporterName,
      description,
      priority = "MEDIUM",
      imageUrls = [],
    } = body;

    if (!location || !equipmentType || !reporterName || !description) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    const ticket = await prisma.ticket.create({
      data: {
        location,
        equipmentType,
        reporterName,
        description,
        priority,
        status: "PENDING",
        imageUrls: imageUrls.length > 0 ? JSON.stringify(imageUrls) : null,
      },
    });

    // 解析 imageUrls 回傳
    const ticketWithParsedImages = {
      ...ticket,
      imageUrls: ticket.imageUrls ? JSON.parse(ticket.imageUrls) : null,
    };

    return NextResponse.json(ticketWithParsedImages, { status: 201 });
  } catch (error) {
    console.error("Error creating ticket:", error);
    return NextResponse.json(
      { error: "送出失敗,請稍後再試" },
      { status: 500 }
    );
  }
}

