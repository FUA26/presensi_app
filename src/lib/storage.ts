// src/lib/storage.ts
import { Preferences } from '@capacitor/preferences'
import type { User, TodayStatus, HistoryItem } from '@/types'

const STORAGE_PREFIX = '@npresensi:'

const Storage = {
  async get<T>(key: string): Promise<T | null> {
    const { value } = await Preferences.get({ key: STORAGE_PREFIX + key })
    return value ? JSON.parse(value) : null
  },

  async set<T>(key: string, value: T): Promise<void> {
    await Preferences.set({
      key: STORAGE_PREFIX + key,
      value: JSON.stringify(value)
    })
  },

  async remove(key: string): Promise<void> {
    await Preferences.remove({ key: STORAGE_PREFIX + key })
  },

  async clear(): Promise<void> {
    await Preferences.clear()
  }
}

// Specific storage keys
export const storage = {
  // Auth
  getToken: () => Storage.get<string>('token'),
  setToken: (token: string) => Storage.set('token', token),
  removeToken: () => Storage.remove('token'),

  getDeviceId: () => Storage.get<string>('device_id'),
  setDeviceId: (deviceId: string) => Storage.set('device_id', deviceId),

  // User data
  getUser: () => Storage.get<User>('user'),
  setUser: (user: User) => Storage.set('user', user),
  removeUser: () => Storage.remove('user'),

  // Presensi data
  getTodayStatus: () => Storage.get<TodayStatus>('today_status'),
  setTodayStatus: (status: TodayStatus) => Storage.set('today_status', status),

  getHistory: () => Storage.get<HistoryItem[]>('history'),
  setHistory: (history: HistoryItem[]) => Storage.set('history', history),

  // Clear all data (logout)
  clear: () => Storage.clear()
}
