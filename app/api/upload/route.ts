import { NextRequest, NextResponse } from 'next/server'
import { writeFile, mkdir } from 'fs/promises'
import { join } from 'path'
import { existsSync } from 'fs'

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

    // 確保 uploads 目錄存在
    const uploadsDir = join(process.cwd(), 'public', 'uploads')
    if (!existsSync(uploadsDir)) {
      await mkdir(uploadsDir, { recursive: true })
    }

    const urls: string[] = []

    for (const file of files) {
      if (!file.type.startsWith('image/')) {
        continue
      }

      const bytes = await file.arrayBuffer()
      const buffer = Buffer.from(bytes)

      // 產生唯一檔名：timestamp-random.ext
      const timestamp = Date.now()
      const random = Math.random().toString(36).substring(2, 8)
      const ext = file.name.split('.').pop() || 'jpg'
      const filename = `${timestamp}-${random}.${ext}`

      const filepath = join(uploadsDir, filename)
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

