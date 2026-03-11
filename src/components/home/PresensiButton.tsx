// src/components/home/PresensiButton.tsx
import { usePresensi } from '@/contexts/PresensiContext'

interface PresensiButtonProps {
  onPress: () => void
}

export function PresensiButton({ onPress }: PresensiButtonProps) {
  const { todayStatus } = usePresensi()

  const getButtonText = () => {
    if (!todayStatus || !todayStatus.hasMasuk) {
      return 'Presensi Masuk'
    }
    if (!todayStatus.hasKeluar) {
      return 'Presensi Keluar'
    }
    return 'Presensi Selesai'
  }

  const isDisabled = todayStatus?.hasMasuk && todayStatus?.hasKeluar

  return (
    <button
      onClick={onPress}
      disabled={isDisabled}
      className={`
        w-full rounded-2xl py-6 text-xl font-semibold text-white
        transition-all active:scale-95 disabled:opacity-50 disabled:active:scale-100
        ${isDisabled ? 'bg-gray-400' : 'bg-red-600 shadow-lg shadow-red-600/30 hover:bg-red-700'}
      `}
    >
      {getButtonText()}
    </button>
  )
}
