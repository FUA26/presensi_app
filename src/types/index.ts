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
