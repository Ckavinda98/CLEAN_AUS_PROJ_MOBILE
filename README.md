# Clean AUS – Mobile App (Expo)

React Native (Expo) app for Android and iOS. Connects to the same backend API as the web app. Supports Client (branches, packages, pricing, emergency requests) and Admin (request management, ETA, complete).

## Prerequisites

- Node.js 18+
- Expo Go app on your device (or Android emulator / iOS simulator)
- Backend API running (see `backend/README.md`)

## Setup

1. Install dependencies: `npm install`
2. Configure API URL: set `EXPO_PUBLIC_API_URL` or edit `src/config.ts`:
   - **Android emulator:** use `http://10.0.2.2:5032` to reach host machine’s localhost
   - **iOS simulator:** use `http://localhost:5032`
   - **Physical device:** use your machine’s LAN IP, e.g. `http://192.168.1.x:5032`
3. Start the backend: from `backend` run `dotnet run --project src/CleanAus.API`
4. Start Expo: `npm start`
5. Scan QR code with Expo Go (Android/iOS) or press `a` for Android emulator / `i` for iOS simulator

## Scripts

- `npm start` – Start Expo dev server
- `npm run android` – Run on Android
- `npm run ios` – Run on iOS
- `npm run web` – Run in browser (Expo Web)

## Create an Admin user

Register as a client in the app, then in the backend database run:

```sql
UPDATE Users SET Role = 'Admin' WHERE Email = 'your@email.com';
```

Log out and log in again to see the Admin request management screens.
