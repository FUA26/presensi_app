// src/components/home/StatusCard.tsx
import { Card } from '@/components/ui/card'
import { usePresensi } from '@/contexts/PresensiContext'
import { Clock } from 'lucide-react'

export function StatusCard() {
  const { todayStatus } = usePresensi()

  const getStatusMessage = () => {
    if (!todayStatus) {
      return { text: 'Memuat status...', color: 'text-gray-500' }
    }

    if (!todayStatus.hasMasuk) {
      return { text: 'Belum presensi masuk', color: 'text-yellow-600' }
    }

    if (!todayStatus.hasKeluar) {
      return {
        text: `Sudah presensi masuk: ${todayStatus.timeMasuk}`,
        color: 'text-green-600'
      }
    }

    return {
      text: `Sudah presensi keluar: ${todayStatus.timeKeluar}`,
      color: 'text-blue-600'
    }
  }

  const status = getStatusMessage()

  return (
    <Card className="p-6">
      <div className="flex items-center gap-3">
        <Clock className={`h-6 w-6 ${status.color}`} />
        <div>
          <p className="text-sm text-gray-500">Status Hari Ini</p>
          <p className={`font-semibold ${status.color}`}>{status.text}</p>
        </div>
      </div>
    </Card>
  )
}
