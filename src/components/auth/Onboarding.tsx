// src/components/auth/Onboarding.tsx
import { useState, useEffect } from 'react'
import { Camera } from '@capacitor/camera'
import { Geolocation as Geo } from '@capacitor/geolocation'
import { Capacitor } from '@capacitor/core'
import { MapPin } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'

const ONBOARDING_COMPLETE_KEY = 'onboarding_complete'

export function Onboarding({ onComplete }: { onComplete: () => void }) {
  const [locationGranted, setLocationGranted] = useState(false)
  const [cameraGranted, setCameraGranted] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    checkPermissions()
  }, [])

  const checkPermissions = async () => {
    if (Capacitor.isNativePlatform()) {
      const locStatus = await Geo.checkPermissions()
      const camStatus = await Camera.checkPermissions()

      setLocationGranted(locStatus.location === 'granted')
      setCameraGranted(camStatus.camera === 'granted')

      if (locStatus.location === 'granted' && camStatus.camera === 'granted') {
        onComplete()
      }
    } else {
      // Web: check if onboarding was completed before
      const onboardingComplete = localStorage.getItem(ONBOARDING_COMPLETE_KEY)
      if (onboardingComplete === 'true') {
        // Already completed, skip onboarding
        onComplete()
        return
      }
      await checkWebPermissions()
    }
  }

  const checkWebPermissions = async () => {
    // Check location permission
    if ('permissions' in navigator) {
      try {
        const locPerm = await navigator.permissions.query({ name: 'geolocation' })
        setLocationGranted(locPerm.state === 'granted')
      } catch {
        // Fallback: try getting position to check
        setLocationGranted(false)
      }
    } else {
      setLocationGranted(false)
    }

    // Check camera permission (no direct query, assume false until requested)
    setCameraGranted(false)
  }

  const requestLocation = async () => {
    setIsLoading(true)
    try {
      if (Capacitor.isNativePlatform()) {
        const result = await Geo.requestPermissions()
        if (result.location === 'granted') {
          setLocationGranted(true)
          toast.success('Izin lokasi diberikan')
        } else {
          toast.error('Izin lokasi diperlukan')
        }
      } else {
        // Web: use browser geolocation API
        if ('geolocation' in navigator) {
          navigator.geolocation.getCurrentPosition(
            () => {
              setLocationGranted(true)
              toast.success('Izin lokasi diberikan')
              setIsLoading(false)
            },
            (err) => {
              console.error('Location error:', err)
              toast.error('Izin lokasi ditolak atau error: ' + err.message)
              setIsLoading(false)
            }
          )
          return // Don't set isLoading false here, wait for callback
        } else {
          toast.error('Geolocation tidak didukung browser ini')
        }
      }
    } finally {
      if (Capacitor.isNativePlatform()) {
        setIsLoading(false)
      }
    }
  }

  const requestCamera = async () => {
    setIsLoading(true)
    try {
      if (Capacitor.isNativePlatform()) {
        const result = await Camera.requestPermissions()
        if (result.camera === 'granted') {
          setCameraGranted(true)
          toast.success('Izin kamera diberikan')
        } else {
          toast.error('Izin kamera diperlukan')
        }
      } else {
        // Web: use getUserMedia to request camera permission
        if ('mediaDevices' in navigator && navigator.mediaDevices.getUserMedia) {
          try {
            const stream = await navigator.mediaDevices.getUserMedia({ video: true })
            // Permission granted, stop the stream
            stream.getTracks().forEach((track) => track.stop())
            setCameraGranted(true)
            toast.success('Izin kamera diberikan')
          } catch (err: unknown) {
            console.error('Camera error:', err)
            const errorMsg = err instanceof Error ? err.message : 'Unknown error'
            toast.error('Izin kamera ditolak atau error: ' + errorMsg)
          }
        } else {
          toast.error('Kamera tidak didukung browser ini')
        }
      }
    } finally {
      setIsLoading(false)
    }
  }

  const handleContinue = () => {
    if (locationGranted && cameraGranted) {
      // Mark onboarding as complete for web
      if (!Capacitor.isNativePlatform()) {
        localStorage.setItem(ONBOARDING_COMPLETE_KEY, 'true')
      }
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
