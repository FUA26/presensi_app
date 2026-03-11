// src/contexts/PresensiContext.tsx
import { createContext, useContext, useState, useEffect } from 'react'
import type { ReactNode } from 'react'
import { api } from '@/lib/api'
import { storage } from '@/lib/storage'
import type { TodayStatus, HistoryItem } from '@/types'

interface PresensiContextValue {
  todayStatus: TodayStatus | null
  history: HistoryItem[]
  isLoading: boolean
  refreshTodayStatus: () => Promise<void>
  refreshHistory: () => Promise<void>
}

const PresensiContext = createContext<PresensiContextValue | undefined>(undefined)

export function PresensiProvider({ children }: { children: ReactNode }) {
  const [todayStatus, setTodayStatus] = useState<TodayStatus | null>(null)
  const [history, setHistory] = useState<HistoryItem[]>([])
  const [isLoading, setIsLoading] = useState(false)

  // Load from storage on mount
  useEffect(() => {
    async function loadFromStorage() {
      const savedStatus = await storage.getTodayStatus()
      const savedHistory = await storage.getHistory()

      if (savedStatus) setTodayStatus(savedStatus)
      if (savedHistory) setHistory(savedHistory)
    }

    loadFromStorage()
  }, [])

  const refreshTodayStatus = async () => {
    setIsLoading(true)
    try {
      const response = await api.getHistory()
      // Handle API response that might be wrapped
      const historyData = Array.isArray(response) ? response : (response as any).data || []

      const today = new Date().toISOString().split('T')[0]

      const todayRecord = historyData.find((item: any) => item.date === today)

      const status: TodayStatus = {
        hasMasuk: !!todayRecord?.timeMasuk,
        hasKeluar: !!todayRecord?.timeKeluar,
        timeMasuk: todayRecord?.timeMasuk || null,
        timeKeluar: todayRecord?.timeKeluar || null,
        date: today
      }

      setTodayStatus(status)
      await storage.setTodayStatus(status)
    } finally {
      setIsLoading(false)
    }
  }

  const refreshHistory = async () => {
    setIsLoading(true)
    try {
      const response = await api.getHistory()
      // Handle API response that might be wrapped
      const historyData = Array.isArray(response) ? response : (response as any).data || []
      setHistory(historyData)
      await storage.setHistory(historyData)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <PresensiContext.Provider
      value={{
        todayStatus,
        history,
        isLoading,
        refreshTodayStatus,
        refreshHistory
      }}
    >
      {children}
    </PresensiContext.Provider>
  )
}

export function usePresensi() {
  const context = useContext(PresensiContext)
  if (!context) {
    throw new Error('usePresensi must be used within PresensiProvider')
  }
  return context
}
