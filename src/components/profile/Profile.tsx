// src/components/profile/Profile.tsx
import { useAuth } from '@/contexts/AuthContext'
import { usePresensi } from '@/contexts/PresensiContext'
import { ProfileCard } from './ProfileCard'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'
import { useEffect } from 'react'

export function Profile() {
  const { user, logout, refreshProfile } = useAuth()
  const { refreshTodayStatus, refreshHistory } = usePresensi()

  useEffect(() => {
    refreshProfile()
  }, [])

  const handleLogout = async () => {
    try {
      await logout()
      toast.success('Berhasil logout')
    } catch (err) {
      toast.error('Gagal logout')
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <div className="bg-white p-6">
        <h1 className="text-xl font-semibold text-gray-900">Profil</h1>
      </div>

      <div className="space-y-4 p-6">
        <ProfileCard type="profile" user={user} />
        <ProfileCard type="schedule" user={user} />
        <ProfileCard type="map" user={user} />

        <Button
          onClick={handleLogout}
          variant="outline"
          className="w-full border-red-600 text-red-600 hover:bg-red-50"
        >
          Keluar
        </Button>
      </div>
    </div>
  )
}
