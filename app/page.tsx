'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { StatusCards } from '@/components/StatusCards'
import { TicketCard } from '@/components/TicketCard'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Ticket } from '@/lib/types'

interface Summary {
  total: number
  pending: number
  inProgress: number
  resolved: number
}

export default function Home() {
  const router = useRouter()
  const [summary, setSummary] = useState<Summary>({
    total: 0,
    pending: 0,
    inProgress: 0,
    resolved: 0,
  })
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL')
  const [selectedPriority, setSelectedPriority] = useState<string>('ALL')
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

  const handleRefresh = () => {
    fetchStats()
    fetchTickets()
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
        throw new Error('匯出失敗')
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
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
    } catch (error) {
      console.error('Error exporting tickets:', error)
      alert('匯出失敗，請稍後再試')
    }
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold text-gray-900">故障回報總覽</h2>
        <Button onClick={() => router.push('/tickets/new')}>
          新增故障回報
        </Button>
      </div>

      <StatusCards
        summary={summary}
        selectedStatus={selectedStatus}
        onSelect={handleStatusSelect}
      />

      <div className="bg-white rounded-lg shadow-sm p-4 mb-4">
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
          <div className="flex items-center gap-2">
            <label className="text-sm text-gray-600 whitespace-nowrap">狀態篩選：</label>
            <Select value={selectedStatus} onValueChange={setSelectedStatus}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">全部狀態</SelectItem>
                <SelectItem value="PENDING">待處理</SelectItem>
                <SelectItem value="IN_PROGRESS">處理中</SelectItem>
                <SelectItem value="RESOLVED">已解決</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center gap-2">
            <label className="text-sm text-gray-600 whitespace-nowrap">優先級篩選：</label>
            <Select value={selectedPriority} onValueChange={setSelectedPriority}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">全部優先級</SelectItem>
                <SelectItem value="LOW">低</SelectItem>
                <SelectItem value="MEDIUM">中</SelectItem>
                <SelectItem value="HIGH">高</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Button
            variant="outline"
            onClick={handleExport}
            className="ml-auto"
          >
            匯出目前篩選結果 Excel
          </Button>
        </div>
      </div>

      <div>
        {isLoading ? (
          <div className="text-center py-8 text-gray-500">載入中...</div>
        ) : tickets.length === 0 ? (
          <div className="text-center py-8 text-gray-500">目前沒有故障單</div>
        ) : (
          tickets.map((ticket) => (
            <TicketCard
              key={ticket.id}
              ticket={ticket}
              onStatusUpdate={handleRefresh}
            />
          ))
        )}
      </div>
    </div>
  )
}

