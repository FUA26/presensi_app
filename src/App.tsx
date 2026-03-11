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

  if (showOnboarding) {
    return <Onboarding onComplete={() => setShowOnboarding(false)} />
  }

  if (!isAuthenticated) {
    return <Login />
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
