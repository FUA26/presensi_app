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
