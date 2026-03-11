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
