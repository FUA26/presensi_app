# N-Presensi Implementation Plan

> **For agentic workers:** REQUIRED: Use superpowers:subagent-driven-development (if subagents available) or superpowers:executing-plans to implement this plan. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a mobile attendance application with React + Vite + shadcn/ui, supporting device-binding authentication, location validation, face detection, and multiple work modes (WFO, WFH, PDL).

**Architecture:** Monolithic components with custom hooks for business logic. Context API for global state (Auth, Presensi). Capacitor Storage for persistent data. Capacitor for Android native features, PWA for iOS.

**Tech Stack:** React 19, TypeScript, Vite, shadcn/ui, Tailwind CSS, Capacitor 6, Leaflet, TensorFlow.js, Sonner, Axios

---

## File Structure Map

```
src/
├── main.tsx                 # Entry point
├── App.tsx                  # Root with providers
├── index.css                # Global styles + Tailwind config
├── lib/
│   ├── utils.ts            # Utility functions (cn, distance calc, etc.)
│   ├── api.ts              # API client with axios + interceptors
│   └── storage.ts          # Capacitor Preferences wrapper
├── hooks/
│   ├── useAuth.ts          # Auth logic (login, logout, token check)
│   ├── useLocation.ts      # GPS + Leaflet map logic
│   ├── usePresensi.ts      # Presensi submit + history logic
│   └── useFaceDetection.ts # TF.js BlazeFace integration
├── contexts/
│   ├── AuthContext.tsx     # Auth state provider
│   └── PresensiContext.tsx # Presensi state provider
├── components/
│   ├── theme-provider.tsx  # shadcn theme provider
│   ├── ui/                 # shadcn components (button, card, input, toast)
│   ├── layout/
│   │   ├── BottomNav.tsx   # Bottom navigation component
│   │   └── SplashScreen.tsx # Splash screen with logo
│   ├── auth/
│   │   ├── Onboarding.tsx  # Permission request screen
│   │   └── Login.tsx       # Login form
│   ├── home/
│   │   ├── Home.tsx        # Main home screen
│   │   ├── DateTimeCard.tsx # Real-time date/time card
│   │   ├── StatusCard.tsx  # Today's attendance status
│   │   ├── PresensiButton.tsx # Main presensi button
│   │   ├── PresensiModal.tsx # Presensi flow container
│   │   ├── TypeSelector.tsx # WFO/WFH/PDL selection
│   │   ├── MapPreview.tsx  # Map + radius validation
│   │   ├── CameraCapture.tsx # Camera + face detection
│   │   └── PreviewSubmit.tsx # Preview + submit
│   ├── history/
│   │   ├── History.tsx     # History list screen
│   │   └── HistoryCard.tsx # Single history item card
│   └── profile/
│       ├── Profile.tsx     # Profile screen
│       └── ProfileCard.tsx # Profile info card
├── config/
│   └── env.ts              # Environment config
├── routes.tsx              # Route definitions
└── types/
    └── index.ts            # TypeScript types
```

---

## Chunk 1: Foundation Setup

### Task 1: Install Dependencies

**Files:**
- Modify: `package.json`

- [ ] **Step 1: Install core dependencies**

```bash
npm install @capacitor/android@^6.0.0 @capacitor/app@^6.0.0 @capacitor/camera@^6.0.0 @capacitor/device@^6.0.0 @capacitor/geolocation@^6.0.0 @capacitor/preferences@^6.0.0 @capacitor/status-bar@^6.0.0 @capacitor/cli@^6.0.0 leaflet@^1.9.4 react-leaflet@^4.2.1 @tensorflow/tfjs@^4.17.0 @tensorflow-models/blazeface@^0.1.0 sonner@^1.4.0 axios@^1.6.0 date-fns@^3.0.0
```

- [ ] **Step 2: Install dev dependencies**

```bash
npm install -D vite-plugin-pwa@^0.17.0 @types/leaflet@^1.9.0
```

- [ ] **Step 3: Initialize Capacitor**

```bash
npx cap init "N-Presensi" "com.npresensi.app"
```

- [ ] **Step 4: Commit**

```bash
git add package.json package-lock.json capacitor.config.ts
git commit -m "feat: install core dependencies (capacitor, leaflet, tfjs, sonner)"
```

---

### Task 2: Environment Configuration

**Files:**
- Create: `src/config/env.ts`
- Create: `.env.development`
- Create: `.env.production`

- [ ] **Step 1: Create environment config file**

```typescript
// src/config/env.ts
export const ENV = {
  development: 'http://localhost:4000',
  staging: 'https://staging-api.example.com',
  production: 'https://api.example.com'
} as const

export const API_BASE_URL = ENV[import.meta.env.MODE as keyof typeof ENV] || ENV.development

export const RETRY_COUNT = 3
export const RETRY_DELAY_BASE = 1000
export const TOKEN_CHECK_TIMEOUT = 5000
```

- [ ] **Step 2: Create .env files**

```bash
# .env.development
VITE_API_BASE_URL=http://localhost:4000

# .env.production
VITE_API_BASE_URL=https://api.example.com
```

- [ ] **Step 3: Commit**

```bash
git add src/config/env.ts .env.development .env.production
git commit -m "feat: add environment configuration"
```

---

### Task 3: TypeScript Types

**Files:**
- Create: `src/types/index.ts`

- [ ] **Step 1: Create type definitions**

```typescript
// src/types/index.ts

export interface User {
  id: string
  nipBaru: string
  nama: string
  jabatan?: string
  kantorLat: number
  kantorLong: number
  kantorRadius: number
  jadwalShift?: string
}

export interface TodayStatus {
  hasMasuk: boolean
  hasKeluar: boolean
  timeMasuk: string | null
  timeKeluar: string | null
  date: string
}

export interface HistoryItem {
  id: string
  date: string
  timeMasuk: string
  timeKeluar?: string
  jenis: '' | 'WFH' | 'PDL'
  keterangan?: string
  lat: number
  long: number
}

export type PresensiJenis = '' | 'WFH' | 'PDL'
export type PresensiStatus = 1 | 0 // 1 = masuk, 0 = keluar

export interface PresensiSubmitData {
  lat: number
  long: number
  status: PresensiStatus
  jenis: PresensiJenis
  keterangan?: string
}

export interface Position {
  lat: number
  long: number
  accuracy: number
  mock: boolean
}

export interface ErrorResponse {
  message: string
  code?: string
}
```

- [ ] **Step 2: Commit**

```bash
git add src/types/index.ts
git commit -m "feat: add TypeScript type definitions"
```

---

### Task 4: Utility Functions

**Files:**
- Create: `src/lib/utils.ts`

- [ ] **Step 1: Create utility functions**

```typescript
// src/lib/utils.ts
import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Calculate distance between two coordinates (Haversine formula) in meters
export function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371e3 // Earth's radius in meters
  const φ1 = (lat1 * Math.PI) / 180
  const φ2 = (lat2 * Math.PI) / 180
  const Δφ = ((lat2 - lat1) * Math.PI) / 180
  const Δλ = ((lon2 - lon1) * Math.PI) / 180

  const a =
    Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))

  return R * c
}

// Format date to Indonesian locale
export function formatDateIndo(date: Date): string {
  return date.toLocaleDateString('id-ID', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
}

// Format time to HH:MM
export function formatTime(date: Date): string {
  return date.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit'
  })
}

// Sleep utility for retry delay
export function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms))
}
```

- [ ] **Step 2: Commit**

```bash
git add src/lib/utils.ts
git commit -m "feat: add utility functions (cn, distance, date format)"
```

---

## Chunk 2: Storage & API Layer

### Task 5: Capacitor Storage Wrapper

**Files:**
- Create: `src/lib/storage.ts`

- [ ] **Step 1: Create storage wrapper**

```typescript
// src/lib/storage.ts
import { Preferences } from '@capacitor/preferences'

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
```

- [ ] **Step 2: Commit**

```bash
git add src/lib/storage.ts
git commit -m "feat: add Capacitor Preferences storage wrapper"
```

---

### Task 6: API Client

**Files:**
- Create: `src/lib/api.ts`

- [ ] **Step 1: Create API client**

```typescript
// src/lib/api.ts
import axios, { AxiosError, AxiosInstance } from 'axios'
import { API_BASE_URL, RETRY_COUNT, RETRY_DELAY_BASE } from '@/config/env'
import type { User, HistoryItem, PresensiSubmitData, ErrorResponse } from '@/types'
import { sleep } from '@/lib/utils'

class ApiClient {
  private client: AxiosInstance
  private token: string | null = null

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      timeout: 15000,
      headers: {
        'Content-Type': 'application/json'
      }
    })

    this.client.interceptors.request.use(config => {
      if (this.token) {
        config.headers.Authorization = `Bearer ${this.token}`
      }
      return config
    })

    this.client.interceptors.response.use(
      response => response,
      error => {
        if (error.response?.status === 401) {
          // Token expired, trigger logout
          this.clearAuth()
          window.location.href = '/login'
        }
        return Promise.reject(error)
      }
    )
  }

  setToken(token: string) {
    this.token = token
  }

  clearAuth() {
    this.token = null
  }

  private async retryWithBackoff<T>(
    fn: () => Promise<T>,
    maxRetries: number = RETRY_COUNT
  ): Promise<T> {
    for (let i = 0; i < maxRetries; i++) {
      try {
        return await fn()
      } catch (error) {
        if (i === maxRetries - 1) throw error
        await sleep(RETRY_DELAY_BASE * (i + 1))
      }
    }
    throw new Error('Max retries exceeded')
  }

  // Auth endpoints
  async login(nipBaru: string, deviceId: string): Promise<{ token: string }> {
    const { data } = await this.client.post('/api/v1/auth/login', {
      nipBaru,
      device_id: deviceId
    })
    return data
  }

  async getProfile(): Promise<User> {
    const { data } = await this.client.get<User>('/api/v1/auth/me')
    return data
  }

  async checkToken(): Promise<boolean> {
    try {
      await this.client.get('/api/v1/auth/check')
      return true
    } catch {
      return false
    }
  }

  async logout(): Promise<void> {
    await this.client.post('/api/v1/auth/logout')
  }

  // Presensi endpoints
  async submitPresensi(data: PresensiSubmitData): Promise<{ success: boolean; message: string }> {
    return this.retryWithBackoff(async () => {
      const formData = new FormData()
      formData.append('lat', data.lat.toString())
      formData.append('long', data.long.toString())
      formData.append('status', data.status.toString())
      formData.append('jenis', data.jenis)
      if (data.keterangan) {
        formData.append('keterangan', data.keterangan)
      }

      const { data: response } = await this.client.post('/api/v1/presensi/submit', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })

      return response
    })
  }

  async getHistory(): Promise<HistoryItem[]> {
    const { data } = await this.client.get<HistoryItem[]>('/api/v1/presensi/history')
    return data
  }
}

export const api = new ApiClient()
```

- [ ] **Step 2: Commit**

```bash
git add src/lib/api.ts
git commit -m "feat: add API client with axios + interceptors + retry"
```

---

## Chunk 3: Context & Hooks

### Task 7: Auth Context

**Files:**
- Create: `src/contexts/AuthContext.tsx`

- [ ] **Step 1: Create AuthContext**

```typescript
// src/contexts/AuthContext.tsx
import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { Device } from '@capacitor/device'
import { api } from '@/lib/api'
import { storage } from '@/lib/storage'
import type { User } from '@/types'

interface AuthContextValue {
  user: User | null
  token: string | null
  deviceId: string
  isAuthenticated: boolean
  isLoading: boolean
  login: (nip: string) => Promise<void>
  logout: () => Promise<void>
  checkToken: () => Promise<boolean>
  refreshProfile: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [deviceId, setDeviceId] = useState<string>('')
  const [isLoading, setIsLoading] = useState(true)

  // Initialize device ID
  useEffect(() => {
    Device.getId().then(info => {
      const id = info.identifier
      setDeviceId(id)
      storage.setDeviceId(id)
    })
  }, [])

  // Initialize auth state from storage
  useEffect(() => {
    async function init() {
      const savedToken = await storage.getToken()
      const savedUser = await storage.getUser()

      if (savedToken && savedUser) {
        setToken(savedToken)
        setUser(savedUser)
        api.setToken(savedToken)
      }
      setIsLoading(false)
    }

    init()
  }, [])

  const login = async (nip: string) => {
    const { token: newToken } = await api.login(nip, deviceId)
    const profile = await api.getProfile()

    setToken(newToken)
    setUser(profile)
    api.setToken(newToken)

    await storage.setToken(newToken)
    await storage.setUser(profile)
  }

  const logout = async () => {
    try {
      await api.logout()
    } finally {
      setToken(null)
      setUser(null)
      api.clearAuth()
      await storage.clear()
    }
  }

  const checkToken = async (): Promise<boolean> => {
    if (!token) return false
    const isValid = await api.checkToken()
    if (!isValid) {
      await logout()
    }
    return isValid
  }

  const refreshProfile = async () => {
    if (!token) return
    const profile = await api.getProfile()
    setUser(profile)
    await storage.setUser(profile)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        deviceId,
        isAuthenticated: !!token && !!user,
        isLoading,
        login,
        logout,
        checkToken,
        refreshProfile
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}
```

- [ ] **Step 2: Commit**

```bash
git add src/contexts/AuthContext.tsx
git commit -m "feat: add AuthContext with login/logout/token check"
```

---

### Task 8: Presensi Context

**Files:**
- Create: `src/contexts/PresensiContext.tsx`

- [ ] **Step 1: Create PresensiContext**

```typescript
// src/contexts/PresensiContext.tsx
import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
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
      const historyData = await api.getHistory()
      const today = new Date().toISOString().split('T')[0]

      const todayRecord = historyData.find(item => item.date === today)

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
      const historyData = await api.getHistory()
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
```

- [ ] **Step 2: Commit**

```bash
git add src/contexts/PresensiContext.tsx
git commit -m "feat: add PresensiContext with today status and history"
```

---

### Task 9: useLocation Hook

**Files:**
- Create: `src/hooks/useLocation.ts`

- [ ] **Step 1: Create useLocation hook**

```typescript
// src/hooks/useLocation.ts
import { useState, useEffect } from 'react'
import { Geolocation, Position } from '@capacitor/geolocation'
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
      const mock = pos.mock || false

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
```

- [ ] **Step 2: Commit**

```bash
git add src/hooks/useLocation.ts
git commit -m "feat: add useLocation hook with radius validation"
```

---

### Task 10: useFaceDetection Hook

**Files:**
- Create: `src/hooks/useFaceDetection.ts`

- [ ] **Step 1: Create useFaceDetection hook**

```typescript
// src/hooks/useFaceDetection.ts
import { useState, useRef, useEffect } from 'react'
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
```

- [ ] **Step 2: Commit**

```bash
git add src/hooks/useFaceDetection.ts
git commit -m "feat: add useFaceDetection hook with TensorFlow BlazeFace"
```

---

## Chunk 4: UI Components (shadcn setup)

### Task 11: Install shadcn/ui

**Files:**
- Modify: `src/components/ui/` (add shadcn components)

- [ ] **Step 1: Initialize shadcn/ui**

```bash
npx shadcn@latest init -y
```

- [ ] **Step 2: Add required shadcn components**

```bash
npx shadcn@latest add button card input toast label
```

- [ ] **Step 3: Commit**

```bash
git add .
git commit -m "feat: initialize shadcn/ui components"
```

---

### Task 12: Theme Provider Update

**Files:**
- Modify: `src/components/theme-provider.tsx`

- [ ] **Step 1: Update theme provider for light mode only**

```typescript
// src/components/theme-provider.tsx
import { ReactNode } from "react"

export function ThemeProvider({ children }: { children: ReactNode }) {
  // Light mode only, no theme switching
  return <div className="light">{children}</div>
}
```

- [ ] **Step 2: Update global styles with red theme**

```css
/* src/index.css - Add red theme variables */
@layer base {
  :root {
    --background: 0 0% 100%;
    --foreground: 222.2 84% 4.9%;
    --card: 0 0% 100%;
    --card-foreground: 222.2 84% 4.9%;
    --popover: 0 0% 100%;
    --popover-foreground: 222.2 84% 4.9%;
    --primary: 0 72% 51%; /* red-600 */
    --primary-foreground: 210 40% 98%;
    --secondary: 210 40% 96.1%;
    --secondary-foreground: 222.2 47.4% 11.2%;
    --muted: 210 40% 96.1%;
    --muted-foreground: 215.4 16.3% 46.9%;
    --accent: 210 40% 96.1%;
    --accent-foreground: 222.2 47.4% 11.2%;
    --destructive: 0 84% 60%;
    --destructive-foreground: 210 40% 98%;
    --border: 214.3 31.8% 91.4%;
    --input: 214.3 31.8% 91.4%;
    --ring: 0 72% 51%;
    --radius: 0.5rem;
  }
}
```

- [ ] **Step 3: Commit**

```bash
git add src/components/theme-provider.tsx src/index.css
git commit -m "feat: update theme provider for light mode + red theme"
```

---

### Task 13: Toast/Sonner Setup

**Files:**
- Modify: `src/App.tsx`
- Create: `src/components/ui/toast.tsx`

- [ ] **Step 1: Add Sonner Toaster to App**

```typescript
// src/App.tsx - Add Toaster component
import { Toaster } from 'sonner'

// In JSX return, add:
<Toaster position="top-center" richColors />
```

- [ ] **Step 2: Commit**

```bash
git add src/App.tsx
git commit -m "feat: add Sonner toast component"
```

---

## Chunk 5: Auth Screens

### Task 14: SplashScreen Component

**Files:**
- Create: `src/components/layout/SplashScreen.tsx`

- [ ] **Step 1: Create SplashScreen**

```typescript
// src/components/layout/SplashScreen.tsx
import { FC } from 'react'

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
```

- [ ] **Step 2: Commit**

```bash
git add src/components/layout/SplashScreen.tsx
git commit -m "feat: add SplashScreen component"
```

---

### Task 15: Onboarding Screen

**Files:**
- Create: `src/components/auth/Onboarding.tsx`

- [ ] **Step 1: Create Onboarding component**

```typescript
// src/components/auth/Onboarding.tsx
import { useState, useEffect } from 'react'
import { Camera, Geolocation } from '@capacitor/camera'
import { Geolocation as Geo } from '@capacitor/geolocation'
import { MapPin } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'

export function Onboarding({ onComplete }: { onComplete: () => void }) {
  const [locationGranted, setLocationGranted] = useState(false)
  const [cameraGranted, setCameraGranted] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    checkPermissions()
  }, [])

  const checkPermissions = async () => {
    const locStatus = await Geo.checkPermissions()
    const camStatus = await Camera.checkPermissions()

    setLocationGranted(locStatus.location === 'granted')
    setCameraGranted(camStatus.camera === 'granted')

    if (locStatus.location === 'granted' && camStatus.camera === 'granted') {
      onComplete()
    }
  }

  const requestLocation = async () => {
    setIsLoading(true)
    try {
      const result = await Geo.requestPermissions()
      if (result.location === 'granted') {
        setLocationGranted(true)
        toast.success('Izin lokasi diberikan')
      } else {
        toast.error('Izin lokasi diperlukan')
      }
    } finally {
      setIsLoading(false)
    }
  }

  const requestCamera = async () => {
    setIsLoading(true)
    try {
      const result = await Camera.requestPermissions()
      if (result.camera === 'granted') {
        setCameraGranted(true)
        toast.success('Izin kamera diberikan')
      } else {
        toast.error('Izin kamera diperlukan')
      }
    } finally {
      setIsLoading(false)
    }
  }

  const handleContinue = () => {
    if (locationGranted && cameraGranted) {
      onComplete()
    }
  }

  const allGranted = locationGranted && cameraGranted

  return (
    <div className="flex min-h-screen flex-col items-center justify-between bg-white p-6">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mb-4 text-6xl font-bold text-red-600">N</div>
          <h1 className="text-2xl font-bold text-gray-900">Selamat Datang</h1>
          <p className="mt-2 text-gray-600">
            N-Presensi membutuhkan izin lokasi dan kamera untuk berfungsi.
          </p>
        </div>

        <div className="space-y-4">
          <div className="rounded-xl border p-4">
            <div className="flex items-center gap-3">
              <MapPin className={`h-8 w-8 ${locationGranted ? 'text-green-600' : 'text-gray-400'}`} />
              <div className="flex-1">
                <h3 className="font-semibold">Lokasi</h3>
                <p className="text-sm text-gray-500">
                  {locationGranted ? 'Izin diberikan' : 'Diperlukan untuk presensi WFO'}
                </p>
              </div>
              {!locationGranted && (
                <Button onClick={requestLocation} disabled={isLoading} variant="outline" size="sm">
                  Izinkan
                </Button>
              )}
            </div>
          </div>

          <div className="rounded-xl border p-4">
            <div className="flex items-center gap-3">
              <div className={`h-8 w-8 rounded-full ${cameraGranted ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-400'}`}>
                📷
              </div>
              <div className="flex-1">
                <h3 className="font-semibold">Kamera</h3>
                <p className="text-sm text-gray-500">
                  {cameraGranted ? 'Izin diberikan' : 'Diperlukan untuk verifikasi wajah'}
                </p>
              </div>
              {!cameraGranted && (
                <Button onClick={requestCamera} disabled={isLoading} variant="outline" size="sm">
                  Izinkan
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>

      <Button
        onClick={handleContinue}
        disabled={!allGranted || isLoading}
        className="w-full max-w-md bg-red-600 hover:bg-red-700"
      >
        Lanjut
      </Button>
    </div>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add src/components/auth/Onboarding.tsx
git commit -m "feat: add Onboarding screen with permission requests"
```

---

### Task 16: Login Screen

**Files:**
- Create: `src/components/auth/Login.tsx`

- [ ] **Step 1: Create Login component**

```typescript
// src/components/auth/Login.tsx
import { useState } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card } from '@/components/ui/card'
import { toast } from 'sonner'

export function Login() {
  const [nip, setNip] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const { login } = useAuth()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!nip.trim()) {
      toast.error('Mohon masukkan NIP')
      return
    }

    setIsLoading(true)
    try {
      await login(nip.trim())
      toast.success('Login berhasil')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Login gagal')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-white p-6">
      <Card className="w-full max-w-md p-8">
        <div className="mb-8 text-center">
          <div className="mb-4 text-6xl font-bold text-red-600">N</div>
          <h1 className="text-2xl font-bold text-gray-900">N-Presensi</h1>
          <p className="mt-2 text-gray-600">Masuk dengan NIP anda</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="nip">NIP (Nomor Induk Pegawai)</Label>
            <Input
              id="nip"
              type="text"
              value={nip}
              onChange={e => setNip(e.target.value)}
              placeholder="Contoh: 199001012020121001"
              autoFocus
              disabled={isLoading}
            />
          </div>

          <Button
            type="submit"
            className="w-full bg-red-600 hover:bg-red-700"
            disabled={isLoading}
          >
            {isLoading ? 'Memproses...' : 'Masuk'}
          </Button>
        </form>
      </Card>
    </div>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add src/components/auth/Login.tsx
git commit -m "feat: add Login screen"
```

---

## Chunk 6: Bottom Navigation

### Task 17: BottomNav Component

**Files:**
- Create: `src/components/layout/BottomNav.tsx`

- [ ] **Step 1: Create BottomNav component**

```typescript
// src/components/layout/BottomNav.tsx
import { Link, useLocation } from 'react-router-dom'
import { Home, Clock, User } from 'lucide-react'
import { cn } from '@/lib/utils'

const navItems = [
  { path: '/', label: 'Home', icon: Home },
  { path: '/history', label: 'Riwayat', icon: Clock },
  { path: '/profile', label: 'Profil', icon: User }
]

export function BottomNav() {
  const location = useLocation()

  return (
    <nav className="fixed bottom-0 left-0 right-0 h-16 border-t bg-white">
      <div className="flex h-full items-center justify-around">
        {navItems.map(item => {
          const isActive = location.pathname === item.path
          const Icon = item.icon

          return (
            <Link
              key={item.path}
              to={item.path}
              className={cn(
                'flex flex-col items-center gap-1 px-4 py-2 text-xs transition-colors',
                isActive ? 'text-red-600' : 'text-gray-400'
              )}
            >
              <Icon className={cn('h-5 w-5', isActive && 'fill-current')} />
              <span>{item.label}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add src/components/layout/BottomNav.tsx
git commit -m "feat: add BottomNav component"
```

---

## Chunk 7: Home Screen Components

### Task 18: DateTimeCard Component

**Files:**
- Create: `src/components/home/DateTimeCard.tsx`

- [ ] **Step 1: Create DateTimeCard component**

```typescript
// src/components/home/DateTimeCard.tsx
import { useState, useEffect } from 'react'
import { Calendar, Clock } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { formatDateIndo, formatTime } from '@/lib/utils'

export function DateTimeCard() {
  const [time, setTime] = useState(new Date())

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  return (
    <Card className="bg-gradient-to-br from-red-500 to-red-600 p-6 text-white">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Calendar className="h-5 w-5 opacity-80" />
          <span className="text-sm opacity-90">{formatDateIndo(time)}</span>
        </div>
        <div className="flex items-center gap-2">
          <Clock className="h-5 w-5 opacity-80" />
          <span className="text-xl font-semibold">{formatTime(time)}</span>
        </div>
      </div>
    </Card>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add src/components/home/DateTimeCard.tsx
git commit -m "feat: add DateTimeCard component with real-time clock"
```

---

### Task 19: StatusCard Component

**Files:**
- Create: `src/components/home/StatusCard.tsx`

- [ ] **Step 1: Create StatusCard component**

```typescript
// src/components/home/StatusCard.tsx
import { Card } from '@/components/ui/card'
import { usePresensi } from '@/contexts/PresensiContext'
import { Clock } from 'lucide-react'

export function StatusCard() {
  const { todayStatus } = usePresensi()

  const getStatusMessage = () => {
    if (!todayStatus) {
      return { text: 'Memuat status...', color: 'text-gray-500' }
    }

    if (!todayStatus.hasMasuk) {
      return { text: 'Belum presensi masuk', color: 'text-yellow-600' }
    }

    if (!todayStatus.hasKeluar) {
      return {
        text: `Sudah presensi masuk: ${todayStatus.timeMasuk}`,
        color: 'text-green-600'
      }
    }

    return {
      text: `Sudah presensi keluar: ${todayStatus.timeKeluar}`,
      color: 'text-blue-600'
    }
  }

  const status = getStatusMessage()

  return (
    <Card className="p-6">
      <div className="flex items-center gap-3">
        <Clock className={`h-6 w-6 ${status.color}`} />
        <div>
          <p className="text-sm text-gray-500">Status Hari Ini</p>
          <p className={`font-semibold ${status.color}`}>{status.text}</p>
        </div>
      </div>
    </Card>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add src/components/home/StatusCard.tsx
git commit -m "feat: add StatusCard component"
```

---

### Task 20: PresensiButton Component

**Files:**
- Create: `src/components/home/PresensiButton.tsx`

- [ ] **Step 1: Create PresensiButton component**

```typescript
// src/components/home/PresensiButton.tsx
import { usePresensi } from '@/contexts/PresensiContext'

interface PresensiButtonProps {
  onPress: () => void
}

export function PresensiButton({ onPress }: PresensiButtonProps) {
  const { todayStatus } = usePresensi()

  const getButtonText = () => {
    if (!todayStatus || !todayStatus.hasMasuk) {
      return 'Presensi Masuk'
    }
    if (!todayStatus.hasKeluar) {
      return 'Presensi Keluar'
    }
    return 'Presensi Selesai'
  }

  const isDisabled = todayStatus?.hasMasuk && todayStatus?.hasKeluar

  return (
    <button
      onClick={onPress}
      disabled={isDisabled}
      className={`
        w-full rounded-2xl py-6 text-xl font-semibold text-white
        transition-all active:scale-95 disabled:opacity-50 disabled:active:scale-100
        ${isDisabled ? 'bg-gray-400' : 'bg-red-600 shadow-lg shadow-red-600/30 hover:bg-red-700'}
      `}
    >
      {getButtonText()}
    </button>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add src/components/home/PresensiButton.tsx
git commit -m "feat: add PresensiButton component"
```

---

### Task 21: TypeSelector Component

**Files:**
- Create: `src/components/home/TypeSelector.tsx`

- [ ] **Step 1: Create TypeSelector component**

```typescript
// src/components/home/TypeSelector.tsx
import { useState } from 'react'
import { Building2, Home, Plane } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { PresensiJenis } from '@/types'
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
```

- [ ] **Step 2: Commit**

```bash
git add src/components/home/TypeSelector.tsx
git commit -m "feat: add TypeSelector component (WFO/WFH/PDL)"
```

---

### Task 22: MapPreview Component

**Files:**
- Create: `src/components/home/MapPreview.tsx`

- [ ] **Step 1: Create MapPreview component**

```typescript
// src/components/home/MapPreview.tsx
import { useEffect, useRef } from 'react'
import L from 'leaflet'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { useLocation } from '@/hooks/useLocation'
import { useAuth } from '@/contexts/AuthContext'
import { PresensiJenis } from '@/types'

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
  const circleRef = useRef<L.Circle | null>(null)

  const { user } = useAuth()
  const { position, isInsideRadius, distance, isLoading, getCurrentPosition } = useLocation(user)

  const isWFO = jenis === ''
  const canProceed = !isWFO || (isInsideRadius && distance !== null)

  useEffect(() => {
    if (!mapContainerRef.current) return

    // Initialize map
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

    // Add office marker and radius circle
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

    // Update user marker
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
```

- [ ] **Step 2: Commit**

```bash
git add src/components/home/MapPreview.tsx
git commit -m "feat: add MapPreview component with radius validation"
```

---

### Task 23: CameraCapture Component

**Files:**
- Create: `src/components/home/CameraCapture.tsx`

- [ ] **Step 1: Create CameraCapture component**

```typescript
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
```

- [ ] **Step 2: Commit**

```bash
git add src/components/home/CameraCapture.tsx
git commit -m "feat: add CameraCapture component with face detection"
```

---

### Task 24: PreviewSubmit Component

**Files:**
- Create: `src/components/home/PreviewSubmit.tsx`

- [ ] **Step 1: Create PreviewSubmit component**

```typescript
// src/components/home/PreviewSubmit.tsx
import { useState } from 'react'
import { MapPin } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { api } from '@/lib/api'
import { useAuth } from '@/contexts/AuthContext'
import { usePresensi } from '@/contexts/PresensiContext'
import { toast } from 'sonner'
import type { PresensiJenis } from '@/types'

interface PreviewSubmitProps {
  photo: string
  jenis: PresensiJenis
  keterangan?: string
  lat: number
  long: number
  onComplete: () => void
}

export function PreviewSubmit({
  photo,
  jenis,
  keterangan,
  lat,
  long,
  onComplete
}: PreviewSubmitProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { user } = useAuth()
  const { todayStatus, refreshTodayStatus } = usePresensi()

  const getStatus = (): 1 | 0 => {
    if (!todayStatus?.hasMasuk) return 1 // masuk
    return 0 // keluar
  }

  const getJenisLabel = () => {
    if (jenis === 'WFH') return 'Work From Home'
    if (jenis === 'PDL') return 'Perjalanan Dinas Luar'
    return 'Work From Office'
  }

  const handleSubmit = async () => {
    setIsSubmitting(true)
    try {
      await api.submitPresensi({
        lat,
        long,
        status: getStatus(),
        jenis,
        keterangan
      })

      await refreshTodayStatus()
      toast.success('Presensi berhasil!')
      onComplete()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Gagal submit presensi')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="mx-auto aspect-square w-full max-w-xs overflow-hidden rounded-xl">
        <img src={photo} alt="Preview" className="h-full w-full object-cover" />
      </div>

      <div className="rounded-lg border p-4">
        <h3 className="mb-3 font-semibold">Detail Presensi</h3>

        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-500">Jenis:</span>
            <span className="font-medium">{getJenisLabel()}</span>
          </div>

          {jenis === 'PDL' && keterangan && (
            <div className="flex justify-between">
              <span className="text-gray-500">Keterangan:</span>
              <span className="font-medium">{keterangan}</span>
            </div>
          )}

          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-gray-400" />
            <span className="text-gray-500">
              {lat.toFixed(6)}, {long.toFixed(6)}
            </span>
          </div>

          {user && (
            <div className="flex justify-between">
              <span className="text-gray-500">Status:</span>
              <span className="font-medium">
                {!todayStatus?.hasMasuk ? 'Presensi Masuk' : 'Presensi Keluar'}
              </span>
            </div>
          )}
        </div>
      </div>

      <Button
        onClick={handleSubmit}
        disabled={isSubmitting}
        className="w-full bg-red-600 py-6 text-lg hover:bg-red-700"
      >
        {isSubmitting ? 'Memproses...' : 'Submit Presensi'}
      </Button>
    </div>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add src/components/home/PreviewSubmit.tsx
git commit -m "feat: add PreviewSubmit component"
```

---

### Task 25: PresensiModal Component

**Files:**
- Create: `src/components/home/PresensiModal.tsx`

- [ ] **Step 1: Create PresensiModal component**

```typescript
// src/components/home/PresensiModal.tsx
import { useState } from 'react'
import { X } from 'lucide-react'
import { PresensiJenis } from '@/types'
import { TypeSelector } from './TypeSelector'
import { MapPreview } from './MapPreview'
import { CameraCapture } from './CameraCapture'
import { PreviewSubmit } from './PreviewSubmit'
import { cn } from '@/lib/utils'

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
```

- [ ] **Step 2: Commit**

```bash
git add src/components/home/PresensiModal.tsx
git commit -m "feat: add PresensiModal with multi-step flow"
```

---

### Task 26: Home Screen

**Files:**
- Create: `src/components/home/Home.tsx`

- [ ] **Step 1: Create Home screen**

```typescript
// src/components/home/Home.tsx
import { useState } from 'react'
import { usePresensi } from '@/contexts/PresensiContext'
import { useAuth } from '@/contexts/AuthContext'
import { DateTimeCard } from './DateTimeCard'
import { StatusCard } from './StatusCard'
import { PresensiButton } from './PresensiButton'
import { PresensiModal } from './PresensiModal'

export function Home() {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const { refreshTodayStatus, refreshHistory } = usePresensi()
  const { user } = useAuth()

  const handleModalClose = () => {
    setIsModalOpen(false)
    // Refresh data after presensi
    refreshTodayStatus()
    refreshHistory()
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <div className="bg-white p-6">
        <h1 className="text-xl font-semibold text-gray-900">
          Halo, {user?.nama || 'User'}
        </h1>
        <p className="text-sm text-gray-500">{user?.jabatan || 'Karyawan'}</p>
      </div>

      <div className="space-y-4 p-6">
        <DateTimeCard />
        <StatusCard />
        <PresensiButton onPress={() => setIsModalOpen(true)} />
      </div>

      <PresensiModal isOpen={isModalOpen} onClose={handleModalClose} />
    </div>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add src/components/home/Home.tsx
git commit -m "feat: add Home screen"
```

---

## Chunk 8: History Screen

### Task 27: HistoryCard Component

**Files:**
- Create: `src/components/history/HistoryCard.tsx`

- [ ] **Step 1: Create HistoryCard component**

```typescript
// src/components/history/HistoryCard.tsx
import { Card } from '@/components/ui/card'
import { MapPin } from 'lucide-react'
import type { HistoryItem } from '@/types'
import { formatDateIndo } from '@/lib/utils'

interface HistoryCardProps {
  item: HistoryItem
}

export function HistoryCard({ item }: HistoryCardProps) {
  const getJenisLabel = () => {
    if (item.jenis === 'WFH') return 'Work From Home'
    if (item.jenis === 'PDL') return 'Perjalanan Dinas Luar'
    return 'Work From Office'
  }

  const getJenisColor = () => {
    if (item.jenis === 'WFH') return 'bg-blue-100 text-blue-700'
    if (item.jenis === 'PDL') return 'bg-amber-100 text-amber-700'
    return 'bg-green-100 text-green-700'
  }

  return (
    <Card className="p-4">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm text-gray-500">
            {formatDateIndo(new Date(item.date))}
          </p>
          <div className="mt-2 flex items-center gap-4">
            <div>
              <p className="text-xs text-gray-400">Masuk</p>
              <p className="font-semibold">{item.timeMasuk}</p>
            </div>
            {item.timeKeluar && (
              <div>
                <p className="text-xs text-gray-400">Keluar</p>
                <p className="font-semibold">{item.timeKeluar}</p>
              </div>
            )}
          </div>
          <div className="mt-3 flex items-center gap-2">
            <span className={`rounded-full px-2 py-1 text-xs font-medium ${getJenisColor()}`}>
              {getJenisLabel()}
            </span>
          </div>
          {item.keterangan && (
            <p className="mt-2 text-sm text-gray-600">{item.keterangan}</p>
          )}
        </div>
        <div className="flex items-center gap-1 text-xs text-gray-400">
          <MapPin className="h-3 w-3" />
          <span>{item.lat.toFixed(4)}, {item.long.toFixed(4)}</span>
        </div>
      </div>
    </Card>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add src/components/history/HistoryCard.tsx
git commit -m "feat: add HistoryCard component"
```

---

### Task 28: History Screen

**Files:**
- Create: `src/components/history/History.tsx`

- [ ] **Step 1: Create History screen**

```typescript
// src/components/history/History.tsx
import { useEffect } from 'react'
import { usePresensi } from '@/contexts/PresensiContext'
import { HistoryCard } from './HistoryCard'
import { RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/button'

export function History() {
  const { history, isLoading, refreshHistory } = usePresensi()

  useEffect(() => {
    refreshHistory()
  }, [])

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <div className="bg-white p-6">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-semibold text-gray-900">Riwayat Presensi</h1>
          <Button
            onClick={refreshHistory}
            disabled={isLoading}
            variant="ghost"
            size="icon"
          >
            <RefreshCw className={`h-5 w-5 ${isLoading ? 'animate-spin' : ''}`} />
          </Button>
        </div>
      </div>

      <div className="space-y-3 p-6">
        {history.length === 0 ? (
          <div className="py-12 text-center text-gray-500">
            <p>Belum ada riwayat presensi</p>
          </div>
        ) : (
          history.map(item => (
            <HistoryCard key={item.id} item={item} />
          ))
        )}
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add src/components/history/History.tsx
git commit -m "feat: add History screen"
```

---

## Chunk 9: Profile Screen

### Task 29: ProfileCard Component

**Files:**
- Create: `src/components/profile/ProfileCard.tsx'

- [ ] **Step 1: Create ProfileCard component**

```typescript
// src/components/profile/ProfileCard.tsx
import { Card } from '@/components/ui/card'
import { MapPin, Calendar, User } from 'lucide-react'
import L from 'leaflet'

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
```

- [ ] **Step 2: Commit**

```bash
git add src/components/profile/ProfileCard.tsx
git commit -m "feat: add ProfileCard component"
```

---

### Task 30: Profile Screen

**Files:**
- Create: `src/components/profile/Profile.tsx'

- [ ] **Step 1: Create Profile screen**

```typescript
// src/components/profile/Profile.tsx
import { useAuth } from '@/contexts/AuthContext'
import { usePresensi } from '@/contexts/PresensiContext'
import { ProfileCard } from './ProfileCard'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'
import { useEffect } from 'react'

export function Profile() {
  const { user, logout, refreshProfile } = useAuth()
  const { refreshTodayStatus, refreshHistory } = usePresensi()

  useEffect(() => {
    refreshProfile()
  }, [])

  const handleLogout = async () => {
    try {
      await logout()
      toast.success('Berhasil logout')
    } catch (err) {
      toast.error('Gagal logout')
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <div className="bg-white p-6">
        <h1 className="text-xl font-semibold text-gray-900">Profil</h1>
      </div>

      <div className="space-y-4 p-6">
        <ProfileCard type="profile" user={user} />
        <ProfileCard type="schedule" user={user} />
        <ProfileCard type="map" user={user} />

        <Button
          onClick={handleLogout}
          variant="outline"
          className="w-full border-red-600 text-red-600 hover:bg-red-50"
        >
          Keluar
        </Button>
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add src/components/profile/Profile.tsx
git commit -m "feat: add Profile screen"
```

---

## Chunk 10: App Integration

### Task 31: App.tsx Integration

**Files:**
- Modify: `src/App.tsx'

- [ ] **Step 1: Update App.tsx**

```typescript
// src/App.tsx
import { useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Toaster } from 'sonner'
import { AuthProvider, useAuth } from '@/contexts/AuthContext'
import { PresensiProvider } from '@/contexts/PresensiContext'
import { SplashScreen } from '@/components/layout/SplashScreen'
import { Onboarding } from '@/components/auth/Onboarding'
import { Login } from '@/components/auth/Login'
import { Home } from '@/components/home/Home'
import { History } from '@/components/history/History'
import { Profile } from '@/components/profile/Profile'
import { BottomNav } from '@/components/layout/BottomNav'
import { TOKEN_CHECK_TIMEOUT } from '@/config/env'

function AppContent() {
  const { isAuthenticated, isLoading, checkToken } = useAuth()
  const [showOnboarding, setShowOnboarding] = useState(false)
  const [isChecking, setIsChecking] = useState(true)

  useEffect(() => {
    async function init() {
      try {
        // Check token with timeout
        const isValid = await Promise.race([
          checkToken(),
          new Promise<boolean>(resolve => setTimeout(() => resolve(false), TOKEN_CHECK_TIMEOUT))
        ])

        if (!isValid) {
          setShowOnboarding(true)
        }
      } catch {
        setShowOnboarding(true)
      } finally {
        setIsChecking(false)
      }
    }

    init()
  }, [])

  if (isChecking || isLoading) {
    return <SplashScreen />
  }

  if (showOnboarding || !isAuthenticated) {
    return <Onboarding onComplete={() => setShowOnboarding(false)} />
  }

  return (
    <>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/history" element={<History />} />
        <Route path="/profile" element={<Profile />} />
      </Routes>
      <BottomNav />
    </>
  )
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <PresensiProvider>
          <AppContent />
          <Toaster position="top-center" richColors />
        </PresensiProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
```

- [ ] **Step 2: Commit**

```bash
git add src/App.tsx
git commit -m "feat: integrate all screens with routing and providers"
```

---

## Chunk 11: PWA Configuration

### Task 32: Vite PWA Plugin

**Files:**
- Modify: `vite.config.ts'

- [ ] **Step 1: Add PWA plugin to vite config**

```typescript
// vite.config.ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.ico', 'apple-touch-icon.png', 'mask-icon.svg'],
      manifest: {
        name: 'N-Presensi',
        short_name: 'NPresensi',
        description: 'Aplikasi Presensi',
        theme_color: '#dc2626',
        background_color: '#ffffff',
        display: 'standalone',
        icons: [
          {
            src: 'pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png'
          },
          {
            src: 'pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png'
          },
          {
            src: 'pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any maskable'
          }
        ]
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg}'],
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/.*\/api/,
            handler: 'NetworkFirst',
            options: {
              cacheName: 'api-cache',
              expiration: {
                maxEntries: 50,
                maxAgeSeconds: 60 * 60 * 24 // 24 hours
              }
            }
          }
        ]
      }
    })
  ]
})
```

- [ ] **Step 2: Commit**

```bash
git add vite.config.ts
git commit -m "feat: add PWA configuration for iOS support"
```

---

## Chunk 12: Capacitor Android Setup

### Task 33: Capacitor Android Build

**Files:**
- Create: `android/` (generated by Capacitor)
- Modify: `capacitor.config.ts'

- [ ] **Step 1: Update capacitor config**

```typescript
// capacitor.config.ts
import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.npresensi.app',
  appName: 'N-Presensi',
  webDir: 'dist',
  bundledWebRuntime: false,
  plugins: {
    Camera: {
      permissions: ['camera', 'photos']
    },
    Geolocation: {
      permissions: ['location']
    }
  }
};

export default config;
```

- [ ] **Step 2: Build and sync**

```bash
npm run build
npx cap sync android
```

- [ ] **Step 3: Update AndroidManifest.xml for screenshot prevention**

```xml
<!-- In android/app/src/main/AndroidManifest.xml -->
<activity
  android:name=".MainActivity"
  android:configChanges="orientation|keyboardHidden|keyboard|screenSize|locale|smallestScreenSize|screenLayout|uiMode"
  android:launchMode="singleTask"
  android:theme="@style/AppTheme"
  android:windowSoftInputMode="adjustResize"
  android:flagSecure="true"> <!-- Add this line -->
```

- [ ] **Step 4: Commit**

```bash
git add capacitor.config.ts android/
git commit -m "feat: configure Capacitor for Android build"
```

---

## Chunk 13: Icon & Splash Assets

### Task 34: Generate App Icons

**Files:**
- Create: `public/icon.png`
- Create: `public/pwa-192x192.png`
- Create: `public/pwa-512x512.png`
- Create: `public/splash.png`

- [ ] **Step 1: Create placeholder assets**

Use a tool like https://realfavicongenerator.net/ or create SVG icons with red theme and "N" logo.

- [ ] **Step 2: Commit**

```bash
git add public/
git commit -m "feat: add app icon and splash screen assets"
```

---

## Chunk 14: Testing & Build

### Task 35: Final Build Test

**Files:**
- None

- [ ] **Step 1: Run development build**

```bash
npm run dev
```

- [ ] **Step 2: Test all flows in browser**

Test login, presensi flow, history, profile.

- [ ] **Step 3: Build for production**

```bash
npm run build
```

- [ ] **Step 4: Test PWA**

Serve the dist folder and test PWA installation.

- [ ] **Step 5: Build Android APK**

```bash
cd android
./gradlew assembleDebug
```

- [ ] **Step 6: Commit**

```bash
git commit -m "chore: complete implementation and testing"
```

---

## Summary

This implementation plan covers:
1. Foundation setup (dependencies, config, types, utilities)
2. Storage & API layer
3. Context providers (Auth, Presensi)
4. Custom hooks (location, face detection)
5. UI components (shadcn/ui setup, theme)
6. Auth screens (Onboarding, Login)
7. Navigation (BottomNav)
8. Home screen components
9. History screen
10. Profile screen
11. App integration (routing, providers)
12. PWA configuration
13. Capacitor Android setup
14. Icons & assets
15. Final build & testing

Total tasks: 35
Estimated time: 20-30 hours
