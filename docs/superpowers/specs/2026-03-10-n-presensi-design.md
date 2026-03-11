# N-Presensi - Design Document

**Date:** 2026-03-10
**Author:** Design Team
**Status:** Approved

---

## Overview

N-Presensi is a mobile attendance application built with React + Vite + shadcn/ui, wrapped with CapacitorJS for Android and distributed as PWA for iOS. The app allows employees to perform attendance (check-in/check-out) with location validation, face detection, and multiple work modes (WFO, WFH, PDL).

### Key Features
- Device-binding authentication
- Real-time attendance with GPS & face detection
- Multiple work modes (WFO, WFH, PDL)
- 30-day attendance history
- Local caching with API sync
- Anti-fraud (location mock detection)

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| **Framework** | React 19.2.0 + TypeScript 5.9.3 |
| **Build Tool** | Vite 7.2.4 |
| **UI Library** | shadcn/ui + Radix UI + Tailwind CSS 4 |
| **State** | React hooks + Context API |
| **Storage** | Capacitor Preferences |
| **Navigation** | Bottom Tab Navigation |
| **Maps** | Leaflet + OpenStreetMap |
| **Face Detection** | TensorFlow.js + BlazeFace |
| **Android** | Capacitor 6 |
| **iOS** | PWA (vite-plugin-pwa) |
| **Notifications** | Sonner |
| **HTTP Client** | Axios |

---

## Architecture

### Folder Structure

```
src/
├── main.tsx                 # Entry point
├── App.tsx                  # Root with theme + providers
├── index.css                # Global styles
├── lib/
│   ├── utils.ts            # Utility functions
│   ├── api.ts              # API client with axios
│   └── storage.ts          # Capacitor Storage wrapper
├── hooks/
│   ├── useAuth.ts          # Auth logic
│   ├── useLocation.ts      # GPS & Leaflet map
│   ├── usePresensi.ts      # Presensi logic
│   └── useFaceDetection.ts # TF.js face detection
├── components/
│   ├── theme-provider.tsx
│   ├── ui/                 # shadcn components
│   ├── layout/
│   │   ├── BottomNav.tsx   # Bottom navigation
│   │   └── SplashScreen.tsx
│   ├── auth/
│   │   ├── Onboarding.tsx  # Permission request
│   │   └── Login.tsx
│   ├── home/
│   │   ├── Home.tsx        # Main home screen
│   │   ├── PresensiButton.tsx
│   │   ├── PresensiModal.tsx
│   │   ├── TypeSelector.tsx
│   │   ├── MapPreview.tsx
│   │   └── CameraCapture.tsx
│   ├── history/
│   │   └── History.tsx
│   └── profile/
│       └── Profile.tsx
└── config/
    └── env.ts              # API base URL per environment
```

### State Management

**AuthContext**
```typescript
{
  user: User | null,
  token: string | null,
  deviceId: string,
  isAuthenticated: boolean,
  login: (nip: string) => Promise<void>,
  logout: () => Promise<void>,
  checkToken: () => Promise<boolean>,
  refreshProfile: () => Promise<void>
}
```

**PresensiContext**
```typescript
{
  todayStatus: TodayStatus | null,
  history: HistoryItem[],
  refreshTodayStatus: () => Promise<void>,
  refreshHistory: () => Promise<void>
}

// TodayStatus
{
  hasMasuk: boolean,
  hasKeluar: boolean,
  timeMasuk: string | null,
  timeKeluar: string | null
}
```

### Storage Keys

| Key | Value |
|-----|-------|
| `@npresensi:token` | JWT token |
| `@npresensi:device_id` | Unique device ID |
| `@npresensi:user` | User profile cache |
| `@npresensi:history` | Attendance history cache |
| `@npresensi:today_status` | Today's attendance status |

---

## Screens & Components

### 1. Splash Screen
- Shows logo + slogan ("Presensi Mudah & Akurat")
- Checks token validity in background (3-5s timeout)
- Navigates to Onboarding (no token) or Home (valid token)

### 2. Onboarding Screen
- Illustration + permission explanations
- Request Location permission
- Request Camera permission
- Navigate to Login after all granted

### 3. Login Screen
- Input: NIP (nipBaru)
- Button: "Masuk"
- Calls `/api/v1/auth/login` with device_id
- Stores token and user data
- Error handling with toast

### 4. Home Screen

**Layout:**
- Header: User name
- Card 1: Real-time date & clock (updates every second)
- Card 2: Today's attendance status
- Presensi button (dynamic: Masuk/Keluar)

**Today Status Card:**
- "Belum presensi masuk"
- "Sudah presensi masuk: 08:00"
- "Sudah presensi keluar: 17:00"

### 5. Presensi Flow (Modal)

**Step 1: Type Selection**
- Radio/Card selection: WFO / WFH / PDL
- Input keterangan (required for PDL)
- Button: "Lanjut"

**Step 2: Map Preview**
- Leaflet map with user location marker
- Office location marker with radius circle
- For WFO: Button disabled if outside radius
- For WFH/PDL: Button always enabled
- Button: "Lanjut"

**Step 3: Camera Capture**
- Native camera via Capacitor
- Take photo → face detection runs
- If no face detected: show error, must retake
- Button: "Lanjut" (enabled only if face detected)

**Step 4: Preview & Submit**
- Show captured photo
- Show location info
- Button: "Submit Presensi"
- On submit: 3x retry mechanism
- Show success/error toast

### 6. History Screen
- List card per date (30 days)
- Each card shows:
  - Date
  - Time in / Time out
  - Type (WFO/WFH/PDL)
  - Location (lat, long)
  - Keterangan (for PDL)

### 7. Profile Screen
- Card 1: Profile (Nama, NIP)
- Card 2: Jadwal Kerja/Shift
- Card 3: Map Lokasi Kantor
- Logout button (bottom)

---

## API Integration

### Base URLs
```typescript
development: 'http://localhost:4000'
staging: 'https://staging-api.example.com'
production: 'https://api.example.com'
```

### Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/auth/login` | Login with nipBaru + device_id |
| GET | `/api/v1/auth/me` | Get user profile |
| GET | `/api/v1/auth/check` | Check token validity |
| POST | `/api/v1/auth/logout` | Logout |
| POST | `/api/v1/presensi/submit` | Submit attendance |
| GET | `/api/v1/presensi/history` | Get 30-day history |

### Request/Response

**Login Request:**
```json
{
  "nipBaru": "199001012020121001",
  "device_id": "unique-device-id-123"
}
```

**Presensi Submit (FormData):**
- `lat`: Latitude
- `long`: Longitude
- `status`: 1 (masuk) / 0 (keluar)
- `jenis`: "" (WFO) / "WFH" / "PDL"
- `keterangan`: Required for PDL
- `foto`: File (NOT sent to API - optional)

---

## Anti-Fraud (Basic Level)

1. **Location Mock Detection**
   - Check `mock` property from Capacitor Geolocation
   - Reject if fake GPS detected

2. **Server-side Validation**
   - API validates coordinates are reasonable
   - Device ID binding enforced on server

---

## Error Handling & Loading

### Retry Mechanism
```typescript
const submitWithRetry = async (data, maxRetries = 3) => {
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await api.submitPresensi(data)
    } catch (error) {
      if (i === maxRetries - 1) throw error
      await delay(1000 * (i + 1)) // exponential backoff
    }
  }
}
```

### Toast Messages (Sonner)
- Success: "Berhasil presensi masuk"
- Error: "Gagal submit. Silakan coba lagi"
- Warning: "Anda di luar radius kantor"
- Info: "Memproses..."

---

## Design System

### Colors
```css
--primary: #dc2626;      /* red-600 */
--primary-dark: #b91c1c; /* red-700 */
--primary-light: #fca5a5; /* red-300 */
--background: #ffffff;
--foreground: #0f172a;   /* slate-900 */
--muted: #f1f5f9;        /* slate-100 */
--border: #e2e8f0;       /* slate-200 */
--success: #22c55e;
--error: #ef4444;
--warning: #f59e0b;
```

### Typography
- Font: Inter
- Headings: font-semibold, text-xl
- Body: font-normal, text-sm/text-base

### Components
- Buttons: rounded-lg, h-10, px-4
- Cards: rounded-xl, p-4, bg-white, shadow-sm
- Inputs: rounded-md, border-2, focus:ring-2
- Bottom Nav: h-16, fixed, border-t

---

## Capacitor Configuration

```typescript
{
  appId: 'com.npresensi.app',
  appName: 'N-Presensi',
  webDir: 'dist',
  plugins: {
    Camera: { permissions: ['camera', 'photos'] },
    Geolocation: { permissions: ['location'] },
    Device: { info: true },
    StatusBar: { style: 'dark' }
  }
}
```

### PWA Configuration
```typescript
{
  name: 'N-Presensi',
  short_name: 'NPresensi',
  theme_color: '#dc2626',
  background_color: '#ffffff',
  display: 'standalone',
  orientation: 'portrait'
}
```

---

## Implementation Phases

### Phase 1: Foundation
1. Project setup + dependencies
2. Environment config + API client
3. Auth flow (Login, Onboarding)
4. Storage wrapper
5. Theme provider + Bottom nav

### Phase 2: Core Features
6. Home screen
7. Presensi flow - Type selection
8. Presensi flow - Map + location
9. Presensi flow - Camera + face detection
10. Presensi flow - Submit with retry
11. History screen

### Phase 3: Polish
12. Profile screen
13. Auto-login + token check
14. Loading states + toasts
15. Icon & Splash screen

### Phase 4: Build & Deploy
16. Capacitor Android build
17. PWA configuration
18. Production build

---

## Dependencies

### Runtime
```json
{
  "@capacitor/android": "^6.0.0",
  "@capacitor/app": "^6.0.0",
  "@capacitor/camera": "^6.0.0",
  "@capacitor/device": "^6.0.0",
  "@capacitor/geolocation": "^6.0.0",
  "@capacitor/preferences": "^6.0.0",
  "@capacitor/status-bar": "^6.0.0",
  "leaflet": "^1.9.4",
  "react-leaflet": "^4.2.1",
  "@tensorflow/tfjs": "^4.17.0",
  "@tensorflow-models/blazeface": "^0.1.0",
  "sonner": "^1.4.0",
  "axios": "^1.6.0"
}
```

### Dev
```json
{
  "@capacitor/cli": "^6.0.0",
  "vite-plugin-pwa": "^0.17.0"
}
```

---

## Testing Strategy

### Test Scenarios
| Scenario | Expected Behavior |
|----------|------------------|
| Login pertama | Device ID tersimpan, token disimpan |
| Login kedua | Auto-login dengan token valid |
| Ganti device | Login ditolak, butuh reset admin |
| Presensi WFO di luar radius | Tombol disabled |
| Presensi WFO dalam radius | Bisa lanjut ke kamera |
| Foto tanpa wajah | Wajib retake |
| Offline saat submit | Retry 3x, tampilkan error |
| PWA di iOS | Bisa di-add to home screen |

---

## Future Enhancements

- Root/Jailbreak detection
- Screenshot prevention
- Face liveness detection
- Background detection during presensi
- Push notifications
- Offline mode with queue sync
