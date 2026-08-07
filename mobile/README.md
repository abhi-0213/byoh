# BYOH Universal Client

**One Expo codebase → iOS, Android, and web.**

This is the primary BYOH product UI (Build Your Own Home). It mirrors the platform architecture from the original Next.js app and talks to the same FastAPI `/backend`.

## Platforms

```bash
cd mobile
npm install

npm run web       # desktop / browser (primary on Windows)
npm run android   # Android emulator or device
npx expo start --tunnel   # Expo Go on iPhone (SDK 54)
```

## Architecture

```
mobile/          ← THIS APP (universal UI)
backend/         ← FastAPI (shared)
frontend/        ← Legacy Next.js dashboard (being superseded)
```

| Concern | Implementation |
|---------|----------------|
| Navigation | Expo Router (file routes) |
| Theme | Indigo/violet dark tokens (`src/theme.ts`) matching web `globals.css` |
| API | `src/api.ts` + `src/services.ts` → `EXPO_PUBLIC_API_URL` |
| Offline | Screens fall back to demo data if backend is down |
| Auth (dev) | `dev-token` (same bypass as web) |

## Env

```bash
# optional — defaults to local FastAPI
EXPO_PUBLIC_API_URL=http://localhost:8000/api/v1
```

## Screens

Landing · Home hub · Wenestu companion · Projects (+ wizard) · Vendors · Profile · Categories · Dream Gallery · What Am I Forgetting?

## Stack

Expo **SDK 54** (App Store Expo Go compatible) · React Native · TypeScript · Expo Router
