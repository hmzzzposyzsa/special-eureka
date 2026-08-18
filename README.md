# Tournament Overlay System (Vercel edition)

Dashboard + live scoreboard overlay for OBS, restructured to run on Vercel's
serverless platform (no long-running server / socket.io needed).

## What changed from the original version

- **No Express server, no socket.io.** The old `server.js` needed a
  persistent process and a writable local disk — Vercel doesn't give you
  either. Everything now lives in `api/*.js` as small serverless functions.
- **Real-time updates -> polling.** The dashboard polls `/api/config` every
  3s, and the overlay polls `/api/matches/:id` every 1s. Updates land within
  about a second, which is plenty for a scoreboard.
- **New banner-style overlay** (`public/overlay.html`), redesigned to look
  like the reference match banner: dark strip, brush-style team names, blue
  vs orange score boxes, a center emblem (your ARDUYY logo), a "MATCH X"
  label, decorative cloud accents on both ends, and a working match timer
  with Start / Pause / Reset controls on the dashboard.
- **Storage caveat:** match data is kept in memory and mirrored to `/tmp` on
  the serverless function. That's reliable while the function stays warm
  (a normal live-stream session), but it is **not guaranteed to survive a
  new deploy or a cold start on a different instance.** For a casual/solo
  OBS setup this is fine. If you want guaranteed persistence, swap
  `lib/store.js` for Vercel KV or Upstash Redis — nothing else needs to
  change.

## Deploy to Vercel

1. Push this folder to a GitHub repo (or run `vercel` from inside it with
   the Vercel CLI installed: `npm i -g vercel`).
2. In the Vercel dashboard, import the repo. No build command or framework
   preset is needed — Vercel will detect the `api/` functions and serve
   `public/` as static files automatically (`vercel.json` already points
   `outputDirectory` at `public`).
3. Deploy. Your dashboard will be live at `https://<your-project>.vercel.app/`.

## Local development

```
npm i -g vercel   # once
vercel dev
```

This runs the same serverless functions and static files locally.

## Using it

- Open the deployed URL -> Dashboard.
- Click a stream card -> "Manage Stream" to edit team names, scores, best-of
  format, match label, layout width, and the match timer.
- Grab the **OBS / Browser Source URL** for that match and add it as a
  Browser Source in OBS (works directly since it's a live URL now), or use
  **Download Overlay HTML** for a "Local File" browser source.
- Background is transparent — drop it straight over your stream layout.

## File map

```
api/
  config.js                  GET  -> list all matches
  matches/index.js           POST -> create a match
  matches/[id].js            GET/POST -> read or update one match (scores,
                                        names, layout, timer)
  download-overlay/[id].js   GET  -> standalone overlay.html for OBS local file
lib/
  store.js                   in-memory + /tmp match persistence
  cors.js                    CORS headers so OBS's local-file overlay can fetch
public/
  dashboard.html             control panel
  overlay.html                the on-stream banner
  style.css                  dashboard styling
  assets/logo-icon.png        your ARDUYY logo, cropped/transparent, used as
                              the overlay's center emblem
matches.seed.json            default matches used on first run
vercel.json                  routing + output directory config
```
