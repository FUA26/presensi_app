// src/contexts/AuthContext.tsx
import { createContext, useContext, useState, useEffect } from 'react'
import type { ReactNode } from 'react'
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
    // Set token BEFORE calling getProfile()
    api.setToken(newToken)
    const profile = await api.getProfile()

    setToken(newToken)
    setUser(profile)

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
