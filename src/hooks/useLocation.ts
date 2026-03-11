// src/hooks/useLocation.ts
import { useState } from 'react'
import { Geolocation } from '@capacitor/geolocation'
import type { Position } from '@capacitor/geolocation'
import { calculateDistance } from '@/lib/utils'
import type { User } from '@/types'

export function useLocation(user: User | null) {
  const [position, setPosition] = useState<{ lat: number; long: number } | null>(null)
  const [isInsideRadius, setIsInsideRadius] = useState(false)
  const [distance, setDistance] = useState<number | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isMock, setIsMock] = useState(false)

  const getCurrentPosition = async () => {
    setIsLoading(true)
    setError(null)

    try {
      const pos: Position = await Geolocation.getCurrentPosition({
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0
      })

      const lat = pos.coords.latitude
      const long = pos.coords.longitude
      const mock = (pos as any).mock || false

      setPosition({ lat, long })
      setIsMock(mock)

      if (mock) {
        setError('Fake GPS terdeteksi')
        setIsLoading(false)
        return
      }

      if (user) {
        const dist = calculateDistance(lat, long, user.kantorLat, user.kantorLong)
        setDistance(dist)
        setIsInsideRadius(dist <= user.kantorRadius)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mendapatkan lokasi')
    } finally {
      setIsLoading(false)
    }
  }

  return {
    position,
    isInsideRadius,
    distance,
    isLoading,
    error,
    isMock,
    getCurrentPosition
  }
}
