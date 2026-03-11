// src/components/layout/SplashScreen.tsx
import type { FC } from 'react'

export const SplashScreen: FC = () => {
  return (
    <div className="flex h-screen w-screen flex-col items-center justify-center bg-white">
      <div className="text-center">
        <div className="mb-4 text-6xl font-bold text-red-600">N</div>
        <h1 className="text-2xl font-bold text-gray-900">N-Presensi</h1>
        <p className="mt-2 text-sm text-gray-500">Presensi Mudah & Akurat</p>
      </div>
      <div className="mt-8 h-8 w-8 animate-spin rounded-full border-4 border-red-600 border-t-transparent" />
    </div>
  )
}
