// src/components/home/Home.tsx
import { useState, useEffect } from 'react'
import { usePresensi } from '@/contexts/PresensiContext'
import { useAuth } from '@/contexts/AuthContext'
import { DateTimeCard } from './DateTimeCard'
import { StatusCard } from './StatusCard'
import { PresensiButton } from './PresensiButton'
import { PresensiModal } from './PresensiModal'

export function Home() {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const { refreshTodayStatus, refreshHistory } = usePresensi()
  const { user } = useAuth()

  // Load data on mount
  useEffect(() => {
    refreshTodayStatus()
    refreshHistory()
  }, [])

  const handleModalClose = () => {
    setIsModalOpen(false)
    // Refresh data after presensi
    refreshTodayStatus()
    refreshHistory()
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <div className="bg-white p-6">
        <h1 className="text-xl font-semibold text-gray-900">
          Halo, {user?.nama || 'User'}
        </h1>
        <p className="text-sm text-gray-500">{user?.jabatan || 'Karyawan'}</p>
      </div>

      <div className="space-y-4 p-6">
        <DateTimeCard />
        <StatusCard />
        <PresensiButton onPress={() => setIsModalOpen(true)} />
      </div>

      <PresensiModal isOpen={isModalOpen} onClose={handleModalClose} />
    </div>
  )
}
