# BYOH Mobile (Expo)

Native iOS & Android app for **BYOH — Build Your Own Home**, matching the web product in `/frontend`.

## Product

Construction planning platform (not rentals):
- **Wenestu** AI companion (roadmap, forgetting checklist, estimates…)
- Projects with INR budgets & construction journey
- Verified vendor discovery & booking
- Categories across Indian home construction

## Stack

- Expo SDK **54** + React Native + TypeScript (matches App Store Expo Go)
- Expo Router
- Design tokens mirrored from `frontend/app/globals.css` (indigo/violet, dark-first)

> **Why SDK 54?** App Store Expo Go often lags the latest SDK. SDK 57 projects show “Project is incompatible — update the app” even when Expo Go is up to date.
## Run

```bash
cd mobile
npm install
npm run ios      # or android / web
npm run typecheck
```

### Windows + iPhone (Expo Go)

Tunnel needs `@expo/ngrok` (already in `devDependencies`). Do **not** rely on a global install:

```powershell
cd mobile
npm install
npx expo start --tunnel
```

Then scan the QR in Expo Go. If tunnel still fails, use the same Wi‑Fi and:

```powershell
npx expo start --lan
```

Allow Node.js through Windows Firewall when prompted.
Set `EXPO_PUBLIC_API_URL` to your FastAPI base (default web uses `http://localhost:8000/api/v1`) when wiring live APIs.

## Screens

| Screen | Route |
|--------|-------|
| Landing | `/` |
| Home hub | `/(tabs)/home` |
| Wenestu companion | `/(tabs)/companion` |
| Projects | `/(tabs)/projects` |
| Vendors | `/(tabs)/vendors` |
| Profile | `/(tabs)/profile` |
| Project detail / wizard | `/projects/[id]`, `/projects/new` |
| What Am I Forgetting? | `/companion/forgetting` |
| Categories | `/categories` |
| Vendor profile | `/vendors/[id]` |
