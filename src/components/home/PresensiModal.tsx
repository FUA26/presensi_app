// src/components/home/PresensiModal.tsx
import { useState } from 'react'
import { X } from 'lucide-react'
import type { PresensiJenis } from '@/types'
import { TypeSelector } from './TypeSelector'
import { MapPreview } from './MapPreview'
import { CameraCapture } from './CameraCapture'
import { PreviewSubmit } from './PreviewSubmit'

type Step = 'type' | 'map' | 'camera' | 'preview'

interface PresensiModalProps {
  isOpen: boolean
  onClose: () => void
}

export function PresensiModal({ isOpen, onClose }: PresensiModalProps) {
  const [step, setStep] = useState<Step>('type')
  const [jenis, setJenis] = useState<PresensiJenis>('')
  const [keterangan, setKeterangan] = useState<string>()
  const [photo, setPhoto] = useState<string | null>(null)
  const [position, setPosition] = useState<{ lat: number; long: number } | null>(null)

  if (!isOpen) return null

  const handleClose = () => {
    setStep('type')
    setJenis('')
    setKeterangan(undefined)
    setPhoto(null)
    setPosition(null)
    onClose()
  }

  const handleTypeSelect = (selectedJenis: PresensiJenis, ket?: string) => {
    setJenis(selectedJenis)
    setKeterangan(ket)
    setStep('map')
  }

  const handleMapContinue = () => {
    setStep('camera')
  }

  const handleCameraCapture = (photoData: string) => {
    setPhoto(photoData)
    setStep('preview')
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 sm:items-center">
      <div className="w-full max-w-lg rounded-t-3xl bg-white p-6 sm:rounded-2xl">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Presensi</h2>
          <button
            onClick={handleClose}
            className="rounded-full p-2 hover:bg-gray-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="max-h-[70vh] overflow-y-auto">
          {step === 'type' && (
            <TypeSelector onSelect={handleTypeSelect} />
          )}

          {step === 'map' && (
            <MapPreview
              jenis={jenis}
              onContinue={handleMapContinue}
              onBack={() => setStep('type')}
            />
          )}

          {step === 'camera' && (
            <CameraCapture
              onCapture={handleCameraCapture}
              onBack={() => setStep('map')}
            />
          )}

          {step === 'preview' && photo && (
            <PreviewSubmit
              photo={photo}
              jenis={jenis}
              keterangan={keterangan}
              lat={position?.lat || 0}
              long={position?.long || 0}
              onComplete={handleClose}
            />
          )}
        </div>
      </div>
    </div>
  )
}
