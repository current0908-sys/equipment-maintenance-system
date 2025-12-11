'use client'

import { useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import {
  STATUS_LABELS,
  PRIORITY_LABELS,
  EQUIPMENT_TYPE_LABELS,
  STATUS_OPTIONS,
} from '@/lib/constants'
import { cn } from '@/lib/utils'

interface Ticket {
  id: number
  createdAt: string
  location: string
  equipmentType: string
  reporterName: string
  description: string
  status: string
  priority: string
  imageUrls: string[]
}

interface TicketCardProps {
  ticket: Ticket
  onStatusUpdate: () => void
}

export function TicketCard({ ticket, onStatusUpdate }: TicketCardProps) {
  const [isUpdating, setIsUpdating] = useState(false)

  const handleStatusChange = async (newStatus: string) => {
    setIsUpdating(true)
    try {
      const response = await fetch(`/api/tickets/${ticket.id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status: newStatus }),
      })

      if (!response.ok) {
        throw new Error('Failed to update status')
      }

      onStatusUpdate()
    } catch (error) {
      console.error('Error updating status:', error)
      alert('更新狀態失敗，請稍後再試')
    } finally {
      setIsUpdating(false)
    }
  }

  const createdAt = new Date(ticket.createdAt)
  const formattedDate = `${createdAt.getFullYear()}/${String(
    createdAt.getMonth() + 1
  ).padStart(2, '0')}/${String(createdAt.getDate()).padStart(2, '0')} ${String(
    createdAt.getHours()
  ).padStart(2, '0')}:${String(createdAt.getMinutes()).padStart(2, '0')}`

  const statusColor = {
    PENDING: 'bg-yellow-100 text-yellow-800',
    IN_PROGRESS: 'bg-blue-100 text-blue-800',
    RESOLVED: 'bg-green-100 text-green-800',
  }[ticket.status] || 'bg-gray-100 text-gray-800'

  const priorityColor = {
    LOW: 'bg-gray-100 text-gray-800',
    MEDIUM: 'bg-orange-100 text-orange-800',
    HIGH: 'bg-red-100 text-red-800',
  }[ticket.priority] || 'bg-gray-100 text-gray-800'

  const displayImages = ticket.imageUrls?.slice(0, 3) || []

  return (
    <Card className="mb-4">
      <CardContent className="p-4">
        <div className="flex justify-between items-start mb-3">
          <div>
            <div className="font-semibold text-lg mb-1">
              #{ticket.id} - {ticket.location}
            </div>
            <div className="text-sm text-muted-foreground">{formattedDate}</div>
          </div>
          <div className="flex gap-2">
            <span
              className={cn(
                'px-2 py-1 rounded-full text-xs font-medium',
                statusColor
              )}
            >
              {STATUS_LABELS[ticket.status] || ticket.status}
            </span>
            <span
              className={cn(
                'px-2 py-1 rounded-full text-xs font-medium',
                priorityColor
              )}
            >
              {PRIORITY_LABELS[ticket.priority] || ticket.priority}
            </span>
          </div>
        </div>

        <div className="space-y-2 mb-3">
          <div className="text-sm">
            <span className="font-medium">設備類型：</span>
            {EQUIPMENT_TYPE_LABELS[ticket.equipmentType] || ticket.equipmentType}
          </div>
          <div className="text-sm">
            <span className="font-medium">報告人：</span>
            {ticket.reporterName}
          </div>
          <div className="text-sm">
            <span className="font-medium">故障說明：</span>
            <p className="mt-1 line-clamp-3">{ticket.description}</p>
          </div>
        </div>

        {displayImages.length > 0 && (
          <div className="flex gap-2 mb-3">
            {displayImages.map((url, index) => (
              <a
                key={index}
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="block"
              >
                <img
                  src={url}
                  alt={`報修圖片 ${index + 1}`}
                  className="w-16 h-16 object-cover rounded border cursor-pointer hover:opacity-80"
                />
              </a>
            ))}
          </div>
        )}

        <div className="mt-4 pt-4 border-t">
          <label className="text-sm font-medium mb-2 block">
            變更狀態：
          </label>
          <select
            value={ticket.status}
            onChange={(e) => handleStatusChange(e.target.value)}
            disabled={isUpdating}
            className="w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          >
            {STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </CardContent>
    </Card>
  )
}

