# Retro Card Arena

A responsive, original-character trading-card battle game built with React, TypeScript, Vite, Express and Socket.IO.

## Gameplay
- Each player has a private five-card hand.
- In private matches, players take turns selecting one card. The other player's card remains hidden.
- Once both cards are locked, the round's stat chooser gets the next turn. The chooser alternates each round.
- Both cards are revealed only after the stat category is locked. The higher value wins.
- Quick CPU matches use the same choose-card-then-choose-stat flow.
- Original champion roster with Power, Speed, Defence, Skill and Energy.

## Run locally
Requires Node.js 20 or newer.
```bash
npm install
npm run dev
```
Vite uses http://localhost:5173 and the Socket.IO server uses http://localhost:3000.

## Production
```bash
npm install
npm run build
npm start
```
The Express server serves the built client and Socket.IO from one origin. Render Blueprint config is included in `render.yaml`.

## Current limitations
Private room state is in memory and clears on server restart. Rooms support two players. This is an MVP: add persistent accounts, server-authoritative card inventory/stat validation, match history, anti-cheat, moderation and native mobile clients before commercial launch.

## Intellectual property
All included characters and visual treatments are original fictional placeholders. Do not use WWE, Pokémon, Power Rangers or other third-party names, logos, characters or artwork in a public/commercial release without the appropriate licences. Create licensed content only with permission.


## Card artwork and asset licensing

The current game uses original procedural low-poly 3D fighter models generated in `src/Fighter3D.tsx`. The model geometry and rendering implementation are dedicated to CC0 1.0 in `ARTWORK-LICENSE.md`. Each of the 100 fighter IDs deterministically produces a different combination of body proportions, helmet, armor, accessories, weapon silhouette and colors. These are rendered as genuine 3D meshes in the card UI; they are not 100 separately sculpted mesh files.

The previous Quaternius card-render thumbnails are no longer used as the fighter portraits. Additional creator-published CC0 packs reviewed for future expansion are listed in `ARTWORK-LICENSE.md`. Always preserve the original license file with any external asset pack you later add.

## Android and iOS app

The React game is wrapped with Capacitor, so the same game code runs on the web, Android and iOS.

### Local setup

Requires Node.js 20+, Android Studio + Android SDK for Android, and macOS + Xcode for iOS.

```bash
npm install
npx cap add android
npx cap add ios
npm run cap:sync
npx cap open android
# On macOS:
npx cap open ios
```

The `.env.mobile` build mode points native apps at the deployed Socket.IO server. The native package contains the UI bundle; online multiplayer requires an internet connection.

### Build Android APK

```bash
npm run cap:sync
cd android
./gradlew assembleDebug
```

The debug APK is generated at `android/app/build/outputs/apk/debug/app-debug.apk`. GitHub Actions also builds a debug APK from `main` and stores it as an artifact. A signed release build and Google Play developer account are required for store publication.

### iOS

Run `npm run cap:sync` on macOS, then open the project in Xcode. A signed archive and Apple Developer account are required for App Store distribution. Windows can prepare the shared React/Capacitor code and Android app, but it cannot run Xcode locally. The manual **iOS Simulator Build** workflow produces an unsigned simulator build for testing, not an App Store IPA.

### Mobile backend

The native app connects to `https://retro-card-arena.onrender.com` for online matches. Configure `VITE_SOCKET_URL` in `.env.mobile` if the backend URL changes.


## Firebase accounts, profiles and player progression

The web client is connected to the Firebase project `retro-card-arena`. The Firebase web config in `src/firebase.ts` is public client configuration; never put a Firebase service-account key in the frontend or commit it to Git.

### Firebase Console setup

1. In **Authentication → Sign-in method**, enable **Google** and choose a support email.
2. In **Authentication → Settings → Authorized domains**, add `retro-card-arena.onrender.com` and keep `localhost` for local development.
3. Create a **Cloud Firestore** database.
4. Open **Firestore → Rules**, paste the contents of `firestore.rules`, and publish. Players can read their own profile and edit only their display name and bio. Stats and awards are server-managed.
5. For server-side player progression, open **Project settings → Service accounts → Generate new private key**. Keep the downloaded JSON private. In the Render service environment, add `FIREBASE_SERVICE_ACCOUNT_JSON` and paste the complete service-account JSON as its value. Do not commit it or send it in chat. Redeploy the Render service after saving it.

### What is included

- Google sign-in on the web app.
- A persistent Firestore player profile with editable display name and bio.
- Match wins, losses, draws, total matches, XP, level and awards displayed in the account panel.
- Server-side Firebase ID-token verification when the Admin service credential is configured.
- Online match results are written only when both players are signed in. The server validates selected fighter IDs and uses its own canonical 100-card deck before calculating the result.
- Awards currently include First Victory, Arena Regular (10 matches) and Champion x10 (10 wins). XP and level are awarded from online match outcomes.

CPU quick-battle results are currently local-only and are not included in the persistent account record.

### Native app sign-in note

The current Google popup flow is for the web app. The Android/iOS native apps still need their Firebase native app registrations and native Google sign-in configuration (Android package `com.retrocardarena.game`, SHA certificate fingerprints, `google-services.json`, and the iOS `GoogleService-Info.plist`). Do not assume Google popup sign-in will work inside the native WebView. Complete the native setup before distributing a new APK as a Google-login-enabled build.
