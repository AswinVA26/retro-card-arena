# Retro Card Arena

A nostalgic, original-character trading-card battle game. Built with React, TypeScript, Vite, Express and Socket.IO.

## Features
- Responsive desktop and mobile-browser game UI
- Original fictional champion roster with five comparable stats: Power, Speed, Defence, Skill and Energy
- Quick matches against a CPU opponent
- Real-time two-player private rooms using five-character invite codes
- Collection screen and round-by-round stat comparisons
- Express health endpoint for hosting platforms

## Run locally
Requires Node.js 20 or newer.

```bash
npm install
npm run dev
```

Vite runs the client on http://localhost:5173 and the Socket.IO server on http://localhost:3000.

## Production
```bash
npm install
npm run build
npm start
```

The Express server serves the built client and Socket.IO from one origin. The included `render.yaml` describes a free Singapore-region Render web service. Connect this repository in Render and deploy the Blueprint.

## Gameplay notes
CPU matches run in the browser. Friend rooms use the Socket.IO server and currently keep room state in memory; restarting the service clears active rooms. A room supports two players. Both players must choose a card; the first player's selected stat is used to compare the round. Both players confirm the next round.

## Roadmap
- Account system and persistent player profiles
- Card unlocks, progression, deck editing and matchmaking
- Database-backed match history and leaderboards
- Moderation, rate limiting and anti-cheat hardening
- Native Android/iOS clients

## Intellectual property
All included characters, names and visual treatments are original placeholders for this project. Do not add third-party franchise characters, logos, names or artwork to a public/commercial release without the relevant licences.
