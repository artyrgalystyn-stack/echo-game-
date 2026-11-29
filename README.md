# ECHO — Нулевой сигнал

Telegram Mini App prototype for a collaborative investigation game.

## Current prototype
- Dark, satellite-style interactive map using Leaflet and CARTO dark tiles.
- Three illustrative investigation markers.
- Clue detail modal and local archive.
- Progress saved in browser localStorage.
- Countdown aligned to the next UTC three-hour boundary.
- Telegram Web App SDK initialization.

## Run locally
Serve this folder with any static web server and open `index.html`. Map tiles and Leaflet are loaded from public CDNs.

## Important prototype limitations
This is a frontend prototype, not a production game backend. Progress is currently local to the device/browser. The countdown is calculated client-side and does not publish shared clues. The map currently uses illustrative coordinates around Amsterdam as a temporary test area.

## Production milestones
1. Select the real campaign city and replace test coordinates with verified locations.
2. Connect Supabase and validate Telegram `initData` on the server.
3. Move clue schedules, clue unlocks, votes, factions and player progress to database/Edge Functions.
4. Implement authoritative UTC three-hour release windows and weekly global story events.
5. Add anti-cheat, rate limits, moderation and admin tools.
6. Configure Telegram bot, Mini App URL and deployment hosting.

## Structure
- `index.html` — app shell
- `css/style.css` — visual system
- `js/app.js` — map, clue interactions, local prototype state
