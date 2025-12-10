'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { StatusCards } from '@/components/StatusCards'
import { TicketCard } from '@/components/TicketCard'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Ticket, TicketStatus, TicketPriority } from '@prisma/client'
import { STATUS_OPTIONS, PRIORITY_OPTIONS } from '@/lib/constants'

export default function HomePage() {
  const router = useRouter()
  const [summary, setSummary] = useState({
    total: 0,
    pending: 0,
    inProgress: 0,
    resolved: 0,
  })
  const [selectedStatus, setSelectedStatus] = useState<TicketStatus | 'ALL'>(
    'ALL'
  )
  const [selectedPriority, setSelectedPriority] = useState<
    TicketPriority | 'ALL'
  >('ALL')
  const [tickets, setTickets] = useState<Ticket[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const fetchStats = async () => {
    try {
      const response = await fetch('/api/tickets/stats')
      if (response.ok) {
        const data = await response.json()
        setSummary(data)
      }
    } catch (error) {
      console.error('Error fetching stats:', error)
    }
  }

  const fetchTickets = async () => {
    setIsLoading(true)
    try {
      const params = new URLSearchParams()
      if (selectedStatus !== 'ALL') {
        params.append('status', selectedStatus)
      }
      if (selectedPriority !== 'ALL') {
        params.append('priority', selectedPriority)
      }

      const response = await fetch(`/api/tickets?${params.toString()}`)
      if (response.ok) {
        const data = await response.json()
        setTickets(data)
      }
    } catch (error) {
      console.error('Error fetching tickets:', error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchStats()
    fetchTickets()
  }, [])

  useEffect(() => {
    fetchTickets()
  }, [selectedStatus, selectedPriority])

  const handleStatusSelect = (status: TicketStatus | 'ALL') => {
    setSelectedStatus(status)
  }

  const handleStatusChange = (status: TicketStatus | 'ALL') => {
    setSelectedStatus(status)
  }

  const handlePriorityChange = (priority: TicketPriority | 'ALL') => {
    setSelectedPriority(priority)
  }

  const handleExport = async () => {
    try {
      const params = new URLSearchParams()
      if (selectedStatus !== 'ALL') {
        params.append('status', selectedStatus)
      }
      if (selectedPriority !== 'ALL') {
        params.append('priority', selectedPriority)
      }

      const response = await fetch(`/api/tickets/export?${params.toString()}`)
      if (response.ok) {
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url

        const contentDisposition = response.headers.get('Content-Disposition')
        let filename = 'tickets.xlsx'
        if (contentDisposition) {
          const filenameMatch = contentDisposition.match(/filename="(.+)"/)
          if (filenameMatch) {
            filename = filenameMatch[1]
          }
        }

        a.download = filename
        document.body.appendChild(a)
        a.click()
        window.URL.revokeObjectURL(url)
        document.body.removeChild(a)
      }
    } catch (error) {
      console.error('Error exporting tickets:', error)
    }
  }

  const handleTicketUpdate = () => {
    fetchStats()
    fetchTickets()
  }

  return (
    <div>
      <StatusCards
        summary={summary}
        selectedStatus={selectedStatus}
        onSelect={handleStatusSelect}
      />

      <div className="mb-6 flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div className="flex flex-col sm:flex-row gap-4 flex-1">
          <div className="flex items-center gap-2">
            <label className="text-sm font-medium text-gray-700">狀態篩選：</label>
            <Select value={selectedStatus} onValueChange={handleStatusChange}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {STATUS_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center gap-2">
            <label className="text-sm font-medium text-gray-700">
              優先級篩選：
            </label>
            <Select
              value={selectedPriority}
              onValueChange={handlePriorityChange}
            >
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {PRIORITY_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <Button onClick={handleExport} variant="outline">
          匯出目前篩選結果 Excel
        </Button>
      </div>

      <div className="mb-6">
        <Button
          onClick={() => router.push('/tickets/new')}
          className="w-full sm:w-auto"
        >
          新增故障回報
        </Button>
      </div>

      {isLoading ? (
        <div className="text-center py-8 text-gray-500">載入中...</div>
      ) : tickets.length === 0 ? (
        <div className="text-center py-8 text-gray-500">目前沒有故障單</div>
      ) : (
        <div>
          {tickets.map((ticket) => (
            <TicketCard
              key={ticket.id}
              ticket={ticket}
              onStatusUpdate={handleTicketUpdate}
            />
          ))}
        </div>
      )}
    </div>
  )
}

