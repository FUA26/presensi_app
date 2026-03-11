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
