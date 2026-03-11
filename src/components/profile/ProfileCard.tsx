// src/components/profile/ProfileCard.tsx
import { Card } from '@/components/ui/card'
import { MapPin, Calendar, User } from 'lucide-react'
import L from 'leaflet'
import { useRef, useEffect } from 'react'

interface ProfileCardProps {
  type: 'profile' | 'schedule' | 'map'
  user?: any
}

// Fix for default markers
delete (L.Icon.Default.prototype as any)._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

export function ProfileCard({ type, user }: ProfileCardProps) {
  if (type === 'profile' && user) {
    return (
      <Card className="p-6">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-red-100">
            <User className="h-7 w-7 text-red-600" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">{user.nama}</h3>
            <p className="text-sm text-gray-500">NIP: {user.nipBaru}</p>
            {user.jabatan && (
              <p className="text-sm text-gray-500">{user.jabatan}</p>
            )}
          </div>
        </div>
      </Card>
    )
  }

  if (type === 'schedule' && user) {
    return (
      <Card className="p-6">
        <div className="flex items-center gap-3">
          <Calendar className="h-6 w-6 text-gray-400" />
          <div>
            <p className="text-sm text-gray-500">Jadwal Kerja</p>
            <p className="font-semibold text-gray-900">
              {user.jadwalShift || 'Senin - Jumat, 08:00 - 17:00'}
            </p>
          </div>
        </div>
      </Card>
    )
  }

  if (type === 'map' && user) {
    // Check if location data exists
    const hasLocation =
      typeof user.kantorLat === 'number' &&
      typeof user.kantorLong === 'number' &&
      typeof user.kantorRadius === 'number'

    if (!hasLocation) {
      return (
        <Card className="p-6">
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <MapPin className="h-4 w-4" />
            <span>Lokasi Kantor tidak tersedia</span>
          </div>
        </Card>
      )
    }

    return (
      <Card className="overflow-hidden p-0">
        <div className="p-4">
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <MapPin className="h-4 w-4" />
            <span>Lokasi Kantor</span>
          </div>
        </div>
        <OfficeMap lat={user.kantorLat} lng={user.kantorLong} radius={user.kantorRadius} />
      </Card>
    )
  }

  return null
}

function OfficeMap({ lat, lng, radius }: { lat: number; lng: number; radius: number }) {
  const mapRef = useRef<L.Map | null>(null)
  const mapContainerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!mapContainerRef.current) return

    const map = L.map(mapContainerRef.current, {
      center: [lat, lng],
      zoom: 15,
      zoomControl: false
    })

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap'
    }).addTo(map)

    L.marker([lat, lng]).addTo(map).bindPopup('Kantor')

    L.circle([lat, lng], {
      radius: radius,
      color: '#3b82f6',
      fillColor: '#3b82f6',
      fillOpacity: 0.1
    }).addTo(map)

    mapRef.current = map

    return () => {
      map.remove()
    }
  }, [lat, lng, radius])

  return <div ref={mapContainerRef} className="h-48 w-full" />
}
