// src/components/history/HistoryCard.tsx
import { Card } from '@/components/ui/card'
import { MapPin } from 'lucide-react'
import type { HistoryItem } from '@/types'
import { formatDateIndo } from '@/lib/utils'

interface HistoryCardProps {
  item: HistoryItem | any
}

export function HistoryCard({ item }: HistoryCardProps) {
  // Defensive checks for API response variations
  const id = item?.id || item?._id || Math.random().toString()
  const date = item?.date || item?.tanggal || new Date().toISOString()
  const timeMasuk = item?.timeMasuk || item?.jam_masuk || '-'
  const timeKeluar = item?.timeKeluar || item?.jam_keluar || null
  const jenis = item?.jenis || 'WFO'
  const keterangan = item?.keterangan
  const lat = typeof item?.lat === 'number' ? item.lat : (typeof item?.latitude === 'number' ? item.latitude : 0)
  const long = typeof item?.long === 'number' ? item.long : (typeof item?.longitude === 'number' ? item.longitude : 0)

  const getJenisLabel = () => {
    if (jenis === 'WFH') return 'Work From Home'
    if (jenis === 'PDL') return 'Perjalanan Dinas Luar'
    return 'Work From Office'
  }

  const getJenisColor = () => {
    if (jenis === 'WFH') return 'bg-blue-100 text-blue-700'
    if (jenis === 'PDL') return 'bg-amber-100 text-amber-700'
    return 'bg-green-100 text-green-700'
  }

  return (
    <Card className="p-4">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm text-gray-500">
            {formatDateIndo(new Date(date))}
          </p>
          <div className="mt-2 flex items-center gap-4">
            <div>
              <p className="text-xs text-gray-400">Masuk</p>
              <p className="font-semibold">{timeMasuk}</p>
            </div>
            {timeKeluar && (
              <div>
                <p className="text-xs text-gray-400">Keluar</p>
                <p className="font-semibold">{timeKeluar}</p>
              </div>
            )}
          </div>
          <div className="mt-3 flex items-center gap-2">
            <span className={`rounded-full px-2 py-1 text-xs font-medium ${getJenisColor()}`}>
              {getJenisLabel()}
            </span>
          </div>
          {keterangan && (
            <p className="mt-2 text-sm text-gray-600">{keterangan}</p>
          )}
        </div>
        <div className="flex items-center gap-1 text-xs text-gray-400">
          <MapPin className="h-3 w-3" />
          <span>{lat.toFixed(4)}, {long.toFixed(4)}</span>
        </div>
      </div>
    </Card>
  )
}
