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
