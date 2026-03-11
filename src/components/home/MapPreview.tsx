import { useEffect, useRef } from 'react'
import L from 'leaflet'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { useLocation } from '@/hooks/useLocation'
import { useAuth } from '@/contexts/AuthContext'
import type { PresensiJenis } from '@/types'

// Fix for default markers in Leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

interface MapPreviewProps {
  jenis: PresensiJenis
  onContinue: () => void
  onBack: () => void
}

export function MapPreview({ jenis, onContinue, onBack }: MapPreviewProps) {
  const mapRef = useRef<L.Map | null>(null)
  const mapContainerRef = useRef<HTMLDivElement>(null)
  const userMarkerRef = useRef<L.Marker | null>(null)

  const { user } = useAuth()
  const { position, isInsideRadius, distance, isLoading, getCurrentPosition } = useLocation(user)

  const isWFO = jenis === ''
  const canProceed = !isWFO || (isInsideRadius && distance !== null)

  useEffect(() => {
    if (!mapContainerRef.current) return

    const map = L.map(mapContainerRef.current, {
      center: [-6.200000, 106.816666],
      zoom: 15,
      zoomControl: false
    })

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap'
    }).addTo(map)

    mapRef.current = map

    return () => {
      map.remove()
      mapRef.current = null
    }
  }, [])

  useEffect(() => {
    if (!mapRef.current || !user) return

    const officeLat = user.kantorLat
    const officeLng = user.kantorLong
    const radius = user.kantorRadius

    L.marker([officeLat, officeLng], {
      icon: L.divIcon({
        html: '<div class="bg-blue-600 w-4 h-4 rounded-full border-2 border-white shadow-lg"></div>',
        className: 'bg-transparent',
        iconSize: [16, 16],
        iconAnchor: [8, 8]
      })
    }).addTo(mapRef.current).bindPopup('Kantor')

    L.circle([officeLat, officeLng], {
      radius: radius,
      color: '#3b82f6',
      fillColor: '#3b82f6',
      fillOpacity: 0.1
    }).addTo(mapRef.current)

    mapRef.current.setView([officeLat, officeLng], 15)
  }, [user])

  useEffect(() => {
    if (!mapRef.current || !position) return

    if (userMarkerRef.current) {
      userMarkerRef.current.setLatLng([position.lat, position.long])
    } else {
      userMarkerRef.current = L.marker([position.lat, position.long], {
        icon: L.divIcon({
          html: '<div class="bg-red-600 w-4 h-4 rounded-full border-2 border-white shadow-lg"></div>',
          className: 'bg-transparent',
          iconSize: [16, 16],
          iconAnchor: [8, 8]
        })
      }).addTo(mapRef.current).bindPopup('Lokasi Anda')
    }

    mapRef.current.setView([position.lat, position.long], 15)
  }, [position])

  const handleRefreshLocation = async () => {
    await getCurrentPosition()
  }

  return (
    <div className="space-y-4">
      <Card className="overflow-hidden p-0">
        <div ref={mapContainerRef} className="h-64 w-full" />
      </Card>

      <div className="rounded-lg bg-gray-50 p-4">
        {isLoading ? (
          <p className="text-center text-gray-500">Mendeteksi lokasi...</p>
        ) : position ? (
          <div className="space-y-2">
            <p className="flex justify-between text-sm">
              <span className="text-gray-500">Jarak ke kantor:</span>
              <span className="font-medium">{distance ? `${distance.toFixed(0)}m` : '-'}</span>
            </p>
            {isWFO && !isInsideRadius && (
              <p className="text-sm font-medium text-red-600">
                Anda di luar radius kantor
              </p>
            )}
          </div>
        ) : (
          <p className="text-center text-gray-500">Tekan tombol untuk mendeteksi lokasi</p>
        )}
      </div>

      <div className="flex gap-3">
        <Button onClick={onBack} variant="outline" className="flex-1">
          Kembali
        </Button>
        <Button
          onClick={handleRefreshLocation}
          disabled={isLoading}
          variant="outline"
          className="flex-1"
        >
          {isLoading ? 'Mencari...' : 'Refresh Lokasi'}
        </Button>
        <Button
          onClick={onContinue}
          disabled={!canProceed}
          className="flex-1 bg-red-600 hover:bg-red-700"
        >
          Lanjut
        </Button>
      </div>
    </div>
  )
}
