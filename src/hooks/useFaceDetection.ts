// src/hooks/useFaceDetection.ts
import { useState, useEffect } from 'react'
import * as tf from '@tensorflow/tfjs'
import * as blazeface from '@tensorflow-models/blazeface'

let model: blazeface.BlazeFaceModel | null = null
let isModelLoading = false

export function useFaceDetection() {
  const [isDetecting, setIsDetecting] = useState(false)
  const [faceDetected, setFaceDetected] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isModelReady, setIsModelReady] = useState(false)

  // Load model once
  useEffect(() => {
    async function loadModel() {
      if (model || isModelLoading) return

      isModelLoading = true
      try {
        await tf.ready()
        model = await blazeface.load()
        setIsModelReady(true)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Gagal memuat model')
      } finally {
        isModelLoading = false
      }
    }

    loadModel()
  }, [])

  const detectFace = async (imageElement: HTMLImageElement): Promise<boolean> => {
    if (!model) {
      setError('Model belum siap')
      return false
    }

    setIsDetecting(true)
    setError(null)

    try {
      const predictions = await model.estimateFaces(imageElement, false)

      const hasFace = predictions.length > 0
      setFaceDetected(hasFace)

      if (!hasFace) {
        setError('Wajah tidak terdeteksi')
      }

      return hasFace
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mendeteksi wajah')
      return false
    } finally {
      setIsDetecting(false)
    }
  }

  return {
    isModelReady,
    isDetecting,
    faceDetected,
    error,
    detectFace
  }
}
