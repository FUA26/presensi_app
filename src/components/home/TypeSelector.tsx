import { useState } from 'react'
import { Building2, Home, Plane } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { PresensiJenis } from '@/types'
import { cn } from '@/lib/utils'

interface TypeSelectorProps {
  onSelect: (jenis: PresensiJenis, keterangan?: string) => void
}

const options = [
  { value: '' as PresensiJenis, label: 'WFO', icon: Building2, desc: 'Work From Office' },
  { value: 'WFH' as PresensiJenis, label: 'WFH', icon: Home, desc: 'Work From Home' },
  { value: 'PDL' as PresensiJenis, label: 'PDL', icon: Plane, desc: 'Perjalanan Dinas Luar' }
]

export function TypeSelector({ onSelect }: TypeSelectorProps) {
  const [selected, setSelected] = useState<PresensiJenis>('')
  const [keterangan, setKeterangan] = useState('')

  const handleContinue = () => {
    if (selected === 'PDL' && !keterangan.trim()) {
      return // Keterangan required for PDL
    }
    onSelect(selected, selected === 'PDL' ? keterangan.trim() : undefined)
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-3">
        {options.map(option => {
          const Icon = option.icon
          return (
            <Card
              key={option.value}
              onClick={() => setSelected(option.value)}
              className={cn(
                'cursor-pointer border-2 p-4 text-center transition-all',
                selected === option.value
                  ? 'border-red-600 bg-red-50'
                  : 'border-gray-200 hover:border-red-300'
              )}
            >
              <Icon className={cn(
                'mx-auto h-6 w-6',
                selected === option.value ? 'text-red-600' : 'text-gray-400'
              )} />
              <p className={cn(
                'mt-2 text-sm font-semibold',
                selected === option.value ? 'text-red-600' : 'text-gray-600'
              )}>
                {option.label}
              </p>
            </Card>
          )
        })}
      </div>

      {selected === 'PDL' && (
        <div>
          <Label htmlFor="keterangan">Keterangan *</Label>
          <Input
            id="keterangan"
            value={keterangan}
            onChange={e => setKeterangan(e.target.value)}
            placeholder="Contoh: Perjalanan dinas ke Jakarta"
          />
        </div>
      )}

      <button
        onClick={handleContinue}
        disabled={!selected || (selected === 'PDL' && !keterangan.trim())}
        className="w-full rounded-lg bg-red-600 py-3 font-semibold text-white disabled:opacity-50"
      >
        Lanjut
      </button>
    </div>
  )
}
