import { NextRequest, NextResponse } from 'next/server'
import { writeFile, mkdir } from 'fs/promises'
import { existsSync } from 'fs'
import path from 'path'

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const files = formData.getAll('files') as File[]

    if (!files || files.length === 0) {
      return NextResponse.json(
        { error: 'No files uploaded' },
        { status: 400 }
      )
    }

    const uploadDir = path.join(process.cwd(), 'public', 'uploads')

    // 確保目錄存在
    if (!existsSync(uploadDir)) {
      await mkdir(uploadDir, { recursive: true })
    }

    const urls: string[] = []

    for (const file of files) {
      if (!file.type || !file.type.startsWith('image/')) {
        continue
      }

      const bytes = await file.arrayBuffer()
      const buffer = Buffer.from(bytes)

      // 產生唯一檔名
      const timestamp = Date.now()
      const random = Math.random().toString(36).substring(2, 9)
      const ext = path.extname(file.name)
      const filename = `${timestamp}-${random}${ext}`
      const filepath = path.join(uploadDir, filename)

      await writeFile(filepath, buffer)

      urls.push(`/uploads/${filename}`)
    }

    if (urls.length === 0) {
      return NextResponse.json(
        { error: 'No valid image files uploaded' },
        { status: 400 }
      )
    }

    return NextResponse.json({ urls })
  } catch (error) {
    console.error('Error uploading files:', error)
    return NextResponse.json(
      { error: 'Failed to upload files' },
      { status: 500 }
    )
  }
}

