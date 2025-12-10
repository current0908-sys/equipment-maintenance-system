'use client'

import { useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Ticket } from '@/lib/types'
import { getEquipmentTypeLabel, getStatusLabel, getPriorityLabel, STATUS_LABELS } from '@/lib/constants'

interface TicketCardProps {
  ticket: Ticket
  onStatusUpdate: () => void
}

export function TicketCard({ ticket, onStatusUpdate }: TicketCardProps) {
  const [isUpdating, setIsUpdating] = useState(false)
  const imageUrls = ticket.imageUrls as string[] | null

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
        throw new Error('更新失敗')
      }

      onStatusUpdate()
    } catch (error) {
      console.error('Error updating status:', error)
      alert('更新狀態失敗，請稍後再試')
    } finally {
      setIsUpdating(false)
    }
  }

  const createdAt = new Date(ticket.createdAt).toLocaleString('zh-TW', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING':
        return 'bg-yellow-100 text-yellow-800'
      case 'IN_PROGRESS':
        return 'bg-blue-100 text-blue-800'
      case 'RESOLVED':
        return 'bg-green-100 text-green-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'HIGH':
        return 'bg-red-100 text-red-800'
      case 'MEDIUM':
        return 'bg-orange-100 text-orange-800'
      case 'LOW':
        return 'bg-gray-100 text-gray-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <Card className="mb-4 bg-white shadow-sm">
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="font-semibold text-gray-900">#{ticket.id}</span>
              <span className="text-sm text-gray-500">{createdAt}</span>
            </div>
          </div>
          <div className="flex gap-2">
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(ticket.status)}`}>
              {getStatusLabel(ticket.status)}
            </span>
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(ticket.priority)}`}>
              {getPriorityLabel(ticket.priority)}
            </span>
          </div>
        </div>

        <div className="space-y-2 mb-3">
          <div>
            <span className="text-sm text-gray-600">位置：</span>
            <span className="text-sm text-gray-900">{ticket.location}</span>
          </div>
          <div>
            <span className="text-sm text-gray-600">設備類型：</span>
            <span className="text-sm text-gray-900">{getEquipmentTypeLabel(ticket.equipmentType)}</span>
          </div>
          <div>
            <span className="text-sm text-gray-600">報告人：</span>
            <span className="text-sm text-gray-900">{ticket.reporterName}</span>
          </div>
          <div>
            <span className="text-sm text-gray-600">故障說明：</span>
            <p className="text-sm text-gray-900 mt-1 line-clamp-3">{ticket.description}</p>
          </div>
        </div>

        {imageUrls && imageUrls.length > 0 && (
          <div className="flex gap-2 mb-3 flex-wrap">
            {imageUrls.slice(0, 3).map((url, index) => (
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
                  className="w-16 h-16 object-cover rounded border border-gray-200 hover:opacity-80 transition-opacity"
                />
              </a>
            ))}
          </div>
        )}

        <div className="mt-4 pt-3 border-t border-gray-200">
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600">變更狀態：</span>
            <Select
              value={ticket.status}
              onValueChange={handleStatusChange}
              disabled={isUpdating}
            >
              <SelectTrigger className="w-32 h-8 text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="PENDING">{STATUS_LABELS.PENDING}</SelectItem>
                <SelectItem value="IN_PROGRESS">{STATUS_LABELS.IN_PROGRESS}</SelectItem>
                <SelectItem value="RESOLVED">{STATUS_LABELS.RESOLVED}</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

