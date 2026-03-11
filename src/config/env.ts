// src/config/env.ts
export const ENV = {
  development: '', // Use Vite proxy during development
  staging: 'https://staging-api.example.com',
  production: 'https://api.example.com'
} as const

export const API_BASE_URL = ENV[import.meta.env.MODE as keyof typeof ENV] || ENV.development

export const RETRY_COUNT = 3
export const RETRY_DELAY_BASE = 1000
export const TOKEN_CHECK_TIMEOUT = 5000
