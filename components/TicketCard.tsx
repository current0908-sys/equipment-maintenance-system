'use client'

import { useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Ticket, TicketStatus } from '@prisma/client'
import { STATUS_LABELS, PRIORITY_LABELS, EQUIPMENT_OPTIONS } from '@/lib/constants'

interface TicketCardProps {
  ticket: Ticket
  onStatusUpdate: () => void
}

export function TicketCard({ ticket, onStatusUpdate }: TicketCardProps) {
  const [isUpdating, setIsUpdating] = useState(false)
  const imageUrls = Array.isArray(ticket.imageUrls)
    ? (ticket.imageUrls as string[])
    : []

  const equipmentLabel =
    EQUIPMENT_OPTIONS.find((opt) => opt.value === ticket.equipmentType)
      ?.label || ticket.equipmentType

  const handleStatusChange = async (newStatus: TicketStatus) => {
    setIsUpdating(true)
    try {
      const response = await fetch(`/api/tickets/${ticket.id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status: newStatus }),
      })

      if (response.ok) {
        onStatusUpdate()
      }
    } catch (error) {
      console.error('Error updating status:', error)
    } finally {
      setIsUpdating(false)
    }
  }

  const statusColor = {
    PENDING: 'bg-yellow-100 text-yellow-800',
    IN_PROGRESS: 'bg-blue-100 text-blue-800',
    RESOLVED: 'bg-green-100 text-green-800',
  }[ticket.status]

  const priorityColor = {
    LOW: 'bg-gray-100 text-gray-800',
    MEDIUM: 'bg-orange-100 text-orange-800',
    HIGH: 'bg-red-100 text-red-800',
  }[ticket.priority]

  const createdAt = new Date(ticket.createdAt).toLocaleString('zh-TW', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })

  return (
    <Card className="mb-4">
      <CardContent className="p-4">
        <div className="flex justify-between items-start mb-2">
          <div>
            <div className="text-lg font-semibold text-gray-900">
              #{ticket.id}
            </div>
            <div className="text-sm text-gray-500">{createdAt}</div>
          </div>
          <div className="flex gap-2">
            <span
              className={`px-2 py-1 rounded-full text-xs font-medium ${statusColor}`}
            >
              {STATUS_LABELS[ticket.status]}
            </span>
            <span
              className={`px-2 py-1 rounded-full text-xs font-medium ${priorityColor}`}
            >
              {PRIORITY_LABELS[ticket.priority]}
            </span>
          </div>
        </div>

        <div className="space-y-2 mb-4">
          <div>
            <span className="text-sm font-medium text-gray-700">位置：</span>
            <span className="text-sm text-gray-900">{ticket.location}</span>
          </div>
          <div>
            <span className="text-sm font-medium text-gray-700">設備類型：</span>
            <span className="text-sm text-gray-900">{equipmentLabel}</span>
          </div>
          <div>
            <span className="text-sm font-medium text-gray-700">報告人：</span>
            <span className="text-sm text-gray-900">{ticket.reporterName}</span>
          </div>
          <div>
            <span className="text-sm font-medium text-gray-700">故障說明：</span>
            <p className="text-sm text-gray-900 mt-1 line-clamp-3">
              {ticket.description}
            </p>
          </div>
        </div>

        {imageUrls.length > 0 && (
          <div className="flex gap-2 mb-4 flex-wrap">
            {imageUrls.slice(0, 3).map((url, idx) => (
              <a
                key={idx}
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="block"
              >
                <img
                  src={url}
                  alt={`報修圖片 ${idx + 1}`}
                  className="w-16 h-16 object-cover rounded border border-gray-200"
                />
              </a>
            ))}
          </div>
        )}

        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-700">變更狀態：</span>
          <Select
            value={ticket.status}
            onValueChange={(value) => handleStatusChange(value as TicketStatus)}
            disabled={isUpdating}
          >
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="PENDING">
                {STATUS_LABELS.PENDING}
              </SelectItem>
              <SelectItem value="IN_PROGRESS">
                {STATUS_LABELS.IN_PROGRESS}
              </SelectItem>
              <SelectItem value="RESOLVED">
                {STATUS_LABELS.RESOLVED}
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardContent>
    </Card>
  )
}

