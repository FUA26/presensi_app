import { useState } from 'react'
import { MapPin } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { api } from '@/lib/api'
import { useAuth } from '@/contexts/AuthContext'
import { usePresensi } from '@/contexts/PresensiContext'
import { toast } from 'sonner'
import type { PresensiJenis } from '@/types'

interface PreviewSubmitProps {
  photo: string
  jenis: PresensiJenis
  keterangan?: string
  lat: number
  long: number
  onComplete: () => void
}

export function PreviewSubmit({
  photo,
  jenis,
  keterangan,
  lat,
  long,
  onComplete
}: PreviewSubmitProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { user } = useAuth()
  const { todayStatus, refreshTodayStatus } = usePresensi()

  const getStatus = (): 1 | 0 => {
    if (!todayStatus?.hasMasuk) return 1 // masuk
    return 0 // keluar
  }

  const getJenisLabel = () => {
    if (jenis === 'WFH') return 'Work From Home'
    if (jenis === 'PDL') return 'Perjalanan Dinas Luar'
    return 'Work From Office'
  }

  const handleSubmit = async () => {
    setIsSubmitting(true)
    try {
      await api.submitPresensi({
        lat,
        long,
        status: getStatus(),
        jenis,
        keterangan
      })

      await refreshTodayStatus()
      toast.success('Presensi berhasil!')
      onComplete()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Gagal submit presensi')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="mx-auto aspect-square w-full max-w-xs overflow-hidden rounded-xl">
        <img src={photo} alt="Preview" className="h-full w-full object-cover" />
      </div>

      <div className="rounded-lg border p-4">
        <h3 className="mb-3 font-semibold">Detail Presensi</h3>

        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-500">Jenis:</span>
            <span className="font-medium">{getJenisLabel()}</span>
          </div>

          {jenis === 'PDL' && keterangan && (
            <div className="flex justify-between">
              <span className="text-gray-500">Keterangan:</span>
              <span className="font-medium">{keterangan}</span>
            </div>
          )}

          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-gray-400" />
            <span className="text-gray-500">
              {lat.toFixed(6)}, {long.toFixed(6)}
            </span>
          </div>

          {user && (
            <div className="flex justify-between">
              <span className="text-gray-500">Status:</span>
              <span className="font-medium">
                {!todayStatus?.hasMasuk ? 'Presensi Masuk' : 'Presensi Keluar'}
              </span>
            </div>
          )}
        </div>
      </div>

      <Button
        onClick={handleSubmit}
        disabled={isSubmitting}
        className="w-full bg-red-600 py-6 text-lg hover:bg-red-700"
      >
        {isSubmitting ? 'Memproses...' : 'Submit Presensi'}
      </Button>
    </div>
  )
}
