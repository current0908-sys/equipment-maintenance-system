'use client'

import { Card, CardContent } from '@/components/ui/card'

interface StatusCardsProps {
  summary: {
    total: number
    pending: number
    inProgress: number
    resolved: number
  }
  selectedStatus: string
  onSelect: (status: string) => void
}

export function StatusCards({ summary, selectedStatus, onSelect }: StatusCardsProps) {
  const cards = [
    { key: 'ALL', label: '總計', count: summary.total },
    { key: 'PENDING', label: '待處理', count: summary.pending },
    { key: 'IN_PROGRESS', label: '處理中', count: summary.inProgress },
    { key: 'RESOLVED', label: '已解決', count: summary.resolved },
  ]

  return (
    <div className="grid grid-cols-2 gap-4 mb-6">
      {cards.map((card) => (
        <Card
          key={card.key}
          className={`cursor-pointer transition-all hover:shadow-md ${
            selectedStatus === card.key
              ? 'ring-2 ring-blue-500 bg-blue-50'
              : 'bg-white'
          }`}
          onClick={() => onSelect(card.key)}
        >
          <CardContent className="p-4">
            <div className="text-sm text-gray-600 mb-1">{card.label}</div>
            <div className="text-2xl font-bold text-gray-900">{card.count}</div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

