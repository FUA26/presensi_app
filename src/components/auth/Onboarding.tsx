// src/components/auth/Onboarding.tsx
import { useState, useEffect } from 'react'
import { Camera } from '@capacitor/camera'
import { Geolocation as Geo } from '@capacitor/geolocation'
import { MapPin } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'

export function Onboarding({ onComplete }: { onComplete: () => void }) {
  const [locationGranted, setLocationGranted] = useState(false)
  const [cameraGranted, setCameraGranted] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    checkPermissions()
  }, [])

  const checkPermissions = async () => {
    const locStatus = await Geo.checkPermissions()
    const camStatus = await Camera.checkPermissions()

    setLocationGranted(locStatus.location === 'granted')
    setCameraGranted(camStatus.camera === 'granted')

    if (locStatus.location === 'granted' && camStatus.camera === 'granted') {
      onComplete()
    }
  }

  const requestLocation = async () => {
    setIsLoading(true)
    try {
      const result = await Geo.requestPermissions()
      if (result.location === 'granted') {
        setLocationGranted(true)
        toast.success('Izin lokasi diberikan')
      } else {
        toast.error('Izin lokasi diperlukan')
      }
    } finally {
      setIsLoading(false)
    }
  }

  const requestCamera = async () => {
    setIsLoading(true)
    try {
      const result = await Camera.requestPermissions()
      if (result.camera === 'granted') {
        setCameraGranted(true)
        toast.success('Izin kamera diberikan')
      } else {
        toast.error('Izin kamera diperlukan')
      }
    } finally {
      setIsLoading(false)
    }
  }

  const handleContinue = () => {
    if (locationGranted && cameraGranted) {
      onComplete()
    }
  }

  const allGranted = locationGranted && cameraGranted

  return (
    <div className="flex min-h-screen flex-col items-center justify-between bg-white p-6">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mb-4 text-6xl font-bold text-red-600">N</div>
          <h1 className="text-2xl font-bold text-gray-900">Selamat Datang</h1>
          <p className="mt-2 text-gray-600">
            N-Presensi membutuhkan izin lokasi dan kamera untuk berfungsi.
          </p>
        </div>

        <div className="space-y-4">
          <div className="rounded-xl border p-4">
            <div className="flex items-center gap-3">
              <MapPin className={`h-8 w-8 ${locationGranted ? 'text-green-600' : 'text-gray-400'}`} />
              <div className="flex-1">
                <h3 className="font-semibold">Lokasi</h3>
                <p className="text-sm text-gray-500">
                  {locationGranted ? 'Izin diberikan' : 'Diperlukan untuk presensi WFO'}
                </p>
              </div>
              {!locationGranted && (
                <Button onClick={requestLocation} disabled={isLoading} variant="outline" size="sm">
                  Izinkan
                </Button>
              )}
            </div>
          </div>

          <div className="rounded-xl border p-4">
            <div className="flex items-center gap-3">
              <div className={`h-8 w-8 rounded-full ${cameraGranted ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-400'}`}>
                📷
              </div>
              <div className="flex-1">
                <h3 className="font-semibold">Kamera</h3>
                <p className="text-sm text-gray-500">
                  {cameraGranted ? 'Izin diberikan' : 'Diperlukan untuk verifikasi wajah'}
                </p>
              </div>
              {!cameraGranted && (
                <Button onClick={requestCamera} disabled={isLoading} variant="outline" size="sm">
                  Izinkan
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>

      <Button
        onClick={handleContinue}
        disabled={!allGranted || isLoading}
        className="w-full max-w-md bg-red-600 hover:bg-red-700"
      >
        Lanjut
      </Button>
    </div>
  )
}
