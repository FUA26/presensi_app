// src/components/history/History.tsx
import { useEffect } from 'react'
import { usePresensi } from '@/contexts/PresensiContext'
import { HistoryCard } from './HistoryCard'
import { RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/button'

export function History() {
  const { history, isLoading, refreshHistory } = usePresensi()

  useEffect(() => {
    refreshHistory()
  }, [])

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <div className="bg-white p-6">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-semibold text-gray-900">Riwayat Presensi</h1>
          <Button
            onClick={refreshHistory}
            disabled={isLoading}
            variant="ghost"
            size="icon"
          >
            <RefreshCw className={`h-5 w-5 ${isLoading ? 'animate-spin' : ''}`} />
          </Button>
        </div>
      </div>

      <div className="space-y-3 p-6">
        {history.length === 0 ? (
          <div className="py-12 text-center text-gray-500">
            <p>Belum ada riwayat presensi</p>
          </div>
        ) : (
          history.map(item => (
            <HistoryCard key={item.id} item={item} />
          ))
        )}
      </div>
    </div>
  )
}
