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

The 100 fighter identities, names, stats and descriptions are original game content. Card illustrations now use rendered 3D fantasy card artwork from **Quaternius – 3D Card Kit: Fantasy**, sourced from Wikimedia Commons. The original pack's creator identifies it as **CC0 1.0** and explicitly permits personal, educational and commercial use. The free Standard pack contains 30 models; the card UI cycles those illustrations across the 100 original fighters.

- Creator's pack and licence: https://quaternius.itch.io/3d-card-kit-fantasy
- Official Quaternius pack page: https://quaternius.com/packs/3dcardkitfantasy.html
- Creator's licence FAQ: https://quaternius.com/faq.html
- Publicly hosted card renders: https://commons.wikimedia.org/wiki/Category:3D_cards_by_Quaternius
- CC0 1.0 deed: https://creativecommons.org/publicdomain/zero/1.0/

The current UI loads the card renders from Wikimedia Commons thumbnails rather than bundling the 3D model files. The card images are shared across the roster; they are not 100 individually unique 3D models. Keep this source and licence record with the project. CC0 covers copyright rights in the contributed artwork; it does not automatically clear unrelated trademarks, privacy, publicity or other third-party rights. Review those separately before commercial release.


## Original 3D fighter artwork

The 100 roster portraits are generated as individual low-poly 3D characters in `src/Fighter3D.tsx`. Each fighter gets a deterministic combination of body proportions, armor, headgear, accessories, weapon silhouette and material colors from its card identity. The geometry and rendering code is original project content and is dedicated to **CC0 1.0** in `ARTWORK-LICENSE.md`. No third-party character likenesses or logos are used. These are procedural 3D models rendered in the card UI, not 100 separately sculpted source meshes.

## Android and iOS app

The web game is wrapped with Capacitor so the same React app can run on Android, iOS and the web.

### Local setup
Requires Node.js 20+, Android Studio + Android SDK for Android, and macOS + Xcode for iOS.

```bash
npm install
npm install @capacitor/core@^7.6.11 @capacitor/android@^7.6.11 @capacitor/ios@^7.6.11
npm install -D @capacitor/cli@^7.6.11
npx cap add android
npx cap add ios
npm run cap:sync
npx cap open android
# On macOS:
npx cap open ios
```

The `.env.mobile` build mode points native apps at the deployed Socket.IO server. The native package contains the UI bundle; multiplayer still requires an internet connection.

### Build Android APK
```bash
npm run cap:sync
cd android
./gradlew assembleDebug
``
The debug APK is generated at `android/app/build/outputs/apk/debug/app-debug.apk`.

GitHub Actions can also build a debug APK from the `main` branch using the **Android APK** workflow. A debug APK is for testing; a signed release build and Google Play developer account are needed for store publication.

### iOS
Run `npm run cap:sync` on macOS, then open the project in Xcode. A signed archive and Apple Developer account are required for App Store distribution. Windows can prepare the shared React/Capacitor code and Android app, but it cannot run Xcode locally.

### Mobile backend
The native app connects to `https://retro-card-arena.onrender.com` for online matches. Keep the backend URL configurable through `VITE_SOCKET_URL` when deploying a different server.
