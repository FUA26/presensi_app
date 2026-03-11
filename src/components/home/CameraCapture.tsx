// src/components/home/CameraCapture.tsx
import { useState, useRef, useEffect } from 'react'
import { Camera, X } from 'lucide-react'
import { Camera as CapacitorCamera, CameraResultType } from '@capacitor/camera'
import { Button } from '@/components/ui/button'
import { useFaceDetection } from '@/hooks/useFaceDetection'
import { toast } from 'sonner'

interface CameraCaptureProps {
  onCapture: (photoData: string) => void
  onBack: () => void
}

export function CameraCapture({ onCapture, onBack }: CameraCaptureProps) {
  const [photo, setPhoto] = useState<string | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const imgRef = useRef<HTMLImageElement>(null)

  const { isModelReady, isDetecting, faceDetected, error, detectFace } = useFaceDetection()

  useEffect(() => {
    // Load face detection model when component mounts
  }, [])

  const takePhoto = async () => {
    try {
      const result = await CapacitorCamera.getPhoto({
        quality: 90,
        allowEditing: false,
        resultType: CameraResultType.DataUrl,
        promptLabelHeader: 'Foto Selfie',
        promptLabelCancel: 'Batal',
        promptLabelPhoto: 'Ambil Foto',
        promptLabelPicture: 'Gunakan Foto'
      })

      setPhoto(result.dataUrl || null)
    } catch (err) {
      // User cancelled
    }
  }

  useEffect(() => {
    async function checkFace() {
      if (photo && imgRef.current && isModelReady) {
        setIsProcessing(true)
        const hasFace = await detectFace(imgRef.current)
        setIsProcessing(false)

        if (!hasFace) {
          toast.error('Wajah tidak terdeteksi, silakan ambil foto ulang')
        }
      }
    }

    checkFace()
  }, [photo, isModelReady])

  const handleContinue = () => {
    if (photo && faceDetected) {
      onCapture(photo)
    }
  }

  const handleRetake = () => {
    setPhoto(null)
  }

  if (!photo) {
    return (
      <div className="flex flex-col items-center justify-center space-y-6 py-12">
        <div className="flex h-48 w-48 items-center justify-center rounded-full bg-gray-100">
          <Camera className="h-16 w-16 text-gray-400" />
        </div>
        <p className="text-center text-gray-500">
          Ambil foto selfie untuk verifikasi wajah
        </p>
        <div className="flex gap-3">
          <Button onClick={onBack} variant="outline" className="flex-1">
            Kembali
          </Button>
          <Button onClick={takePhoto} className="flex-1 bg-red-600 hover:bg-red-700">
            Buka Kamera
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="relative mx-auto aspect-square w-full max-w-xs overflow-hidden rounded-xl bg-gray-100">
        <img
          ref={imgRef}
          src={photo}
          alt="Preview"
          className="h-full w-full object-cover"
          crossOrigin="anonymous"
        />
        {isProcessing && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/50">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-white border-t-transparent" />
          </div>
        )}
        {faceDetected && !isProcessing && (
          <div className="absolute top-2 right-2 rounded-full bg-green-500 p-1">
            <div className="h-4 w-4 rounded-full bg-white" />
          </div>
        )}
        <button
          onClick={handleRetake}
          className="absolute top-2 left-2 rounded-full bg-black/50 p-2 text-white hover:bg-black/70"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 p-3 text-center text-sm text-red-600">
          {error}
        </div>
      )}

      <div className="flex gap-3">
        <Button onClick={handleRetake} variant="outline" className="flex-1">
          Foto Ulang
        </Button>
        <Button
          onClick={handleContinue}
          disabled={!faceDetected || isProcessing}
          className="flex-1 bg-red-600 hover:bg-red-700"
        >
          {isProcessing ? 'Mendeteksi...' : 'Lanjut'}
        </Button>
      </div>
    </div>
  )
}
