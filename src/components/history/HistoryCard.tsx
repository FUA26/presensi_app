// src/components/history/HistoryCard.tsx
import { Card } from '@/components/ui/card'
import { MapPin } from 'lucide-react'
import type { HistoryItem } from '@/types'
import { formatDateIndo } from '@/lib/utils'

interface HistoryCardProps {
  item: HistoryItem
}

export function HistoryCard({ item }: HistoryCardProps) {
  const getJenisLabel = () => {
    if (item.jenis === 'WFH') return 'Work From Home'
    if (item.jenis === 'PDL') return 'Perjalanan Dinas Luar'
    return 'Work From Office'
  }

  const getJenisColor = () => {
    if (item.jenis === 'WFH') return 'bg-blue-100 text-blue-700'
    if (item.jenis === 'PDL') return 'bg-amber-100 text-amber-700'
    return 'bg-green-100 text-green-700'
  }

  return (
    <Card className="p-4">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm text-gray-500">
            {formatDateIndo(new Date(item.date))}
          </p>
          <div className="mt-2 flex items-center gap-4">
            <div>
              <p className="text-xs text-gray-400">Masuk</p>
              <p className="font-semibold">{item.timeMasuk}</p>
            </div>
            {item.timeKeluar && (
              <div>
                <p className="text-xs text-gray-400">Keluar</p>
                <p className="font-semibold">{item.timeKeluar}</p>
              </div>
            )}
          </div>
          <div className="mt-3 flex items-center gap-2">
            <span className={`rounded-full px-2 py-1 text-xs font-medium ${getJenisColor()}`}>
              {getJenisLabel()}
            </span>
          </div>
          {item.keterangan && (
            <p className="mt-2 text-sm text-gray-600">{item.keterangan}</p>
          )}
        </div>
        <div className="flex items-center gap-1 text-xs text-gray-400">
          <MapPin className="h-3 w-3" />
          <span>{item.lat.toFixed(4)}, {item.long.toFixed(4)}</span>
        </div>
      </div>
    </Card>
  )
}
