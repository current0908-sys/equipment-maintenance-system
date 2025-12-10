n'use client'

import { Card, CardContent } from '@/components/ui/card'
import { TicketStatus } from '@prisma/client'

interface StatusCardsProps {
  summary: {
    total: number
    pending: number
    inProgress: number
    resolved: number
  }
  selectedStatus: TicketStatus | 'ALL'
  onSelect: (status: TicketStatus | 'ALL') => void
}

export function StatusCards({
  summary,
  selectedStatus,
  onSelect,
}: StatusCardsProps) {
  const cards = [
    { key: 'ALL' as const, label: '總計', count: summary.total },
    {
      key: 'PENDING' as const,
      label: '待處理',
      count: summary.pending,
    },
    {
      key: 'IN_PROGRESS' as const,
      label: '處理中',
      count: summary.inProgress,
    },
    {
      key: 'RESOLVED' as const,
      label: '已解決',
      count: summary.resolved,
    },
  ]

  return (
    <div className="grid grid-cols-2 gap-4 mb-6">
      {cards.map((card) => (
        <Card
          key={card.key}
          className={`cursor-pointer transition-all ${
            selectedStatus === card.key
              ? 'ring-2 ring-blue-500 bg-blue-50'
              : 'hover:shadow-md'
          }`}
          onClick={() => onSelect(card.key)}
        >
          <CardContent className="p-4">
            <div className="text-sm text-gray-600 mb-1">{card.label}</div>
            <div className="text-3xl font-bold text-gray-900">{card.count}</div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

