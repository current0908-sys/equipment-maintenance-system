'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { StatusCards } from '@/components/StatusCards'
import { TicketCard } from '@/components/TicketCard'
import { Button } from '@/components/ui/button'
import { STATUS_OPTIONS, PRIORITY_OPTIONS } from '@/lib/constants'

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

export default function Home() {
  const router = useRouter()
  const [summary, setSummary] = useState({
    total: 0,
    pending: 0,
    inProgress: 0,
    resolved: 0,
  })
  const [tickets, setTickets] = useState<Ticket[]>([])
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL')
  const [selectedPriority, setSelectedPriority] = useState<string>('ALL')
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
    try {
      setIsLoading(true)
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
  }, [])

  useEffect(() => {
    fetchTickets()
  }, [selectedStatus, selectedPriority])

  const handleStatusSelect = (status: string) => {
    setSelectedStatus(status)
  }

  const handleStatusChange = (value: string) => {
    setSelectedStatus(value)
  }

  const handlePriorityChange = (value: string) => {
    setSelectedPriority(value)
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
      if (!response.ok) {
        throw new Error('Export failed')
      }

      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      
      const now = new Date()
      const filename = `tickets-${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}-${String(now.getHours()).padStart(2, '0')}${String(now.getMinutes()).padStart(2, '0')}.xlsx`
      a.download = filename
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      window.URL.revokeObjectURL(url)
    } catch (error) {
      console.error('Error exporting:', error)
      alert('匯出失敗，請稍後再試')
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

      <div className="mb-6 space-y-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <label className="block text-sm font-medium mb-2">狀態篩選</label>
            <select
              value={selectedStatus}
              onChange={(e) => handleStatusChange(e.target.value)}
              className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="ALL">全部狀態</option>
              {STATUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
          <div className="flex-1">
            <label className="block text-sm font-medium mb-2">優先級篩選</label>
            <select
              value={selectedPriority}
              onChange={(e) => handlePriorityChange(e.target.value)}
              className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="ALL">全部優先級</option>
              {PRIORITY_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex gap-4">
          <Button onClick={handleExport} variant="outline">
            匯出目前篩選結果 Excel
          </Button>
          <Button
            onClick={() => router.push('/tickets/new')}
            className="ml-auto"
          >
            + 新增故障回報
          </Button>
        </div>
      </div>

      {isLoading ? (
        <div className="text-center py-8 text-muted-foreground">
          載入中...
        </div>
      ) : tickets.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground">
          目前沒有故障單
        </div>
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

