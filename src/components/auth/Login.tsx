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
