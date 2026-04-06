# OpenWatch OSINT Dashboard (MVP)

OpenWatch is a browser-based OSINT command center MVP for monitoring public, near-real-time events.  
It provides a mission-style workspace, modular dashboard widgets, map-based event exploration, alert rules, and an AI analyst panel constrained to loaded data.

## Stack

- Next.js (App Router) + TypeScript
- React + Tailwind CSS
- Zustand for client state
- Prisma ORM + SQLite
- React Grid Layout for widget layout system
- Leaflet + React Leaflet for map rendering
- OpenAI API placeholder with deterministic local fallback

## MVP Features Included

- Drag/drop + resizable dashboard widgets
- Save/load layouts from DB
- Workspace page with mission presets and external tool launchers
- Light/dark mode
- Widget types:
  - News feed
  - Earthquake feed
  - Weather alerts
  - Flight tracker summary
  - Cyber/security advisories
  - Market snapshot
  - Global map
  - Keyword alert
  - AI summary
- Interactive map:
  - World event plotting
  - Category layer toggles
  - Time filtering
  - Severity coloring
  - Region zoom presets
  - Marker grouping (cluster-style buckets)
- Unified normalized event schema + swappable provider adapters
- Search/filter by keyword/category/location/severity/time
- In-app alert rules and notification feed
- AI analyst side panel with source URL citations on every response
- Public webcam finder and availability monitor (curated public sources only)
- Webcam connector pipeline with Prisma-backed source catalog and monitoring history
- Source registry with event, webcam, tool, and link entries

## Normalized Event Schema

All provider events are normalized to:

```ts
{
  id,
  source,
  category,
  title,
  summary,
  location: { lat, lng, country, region },
  severity,
  timestamp,
  url,
  tags
}
```

## Public Data Providers (MVP)

- Earthquakes: USGS GeoJSON feed
- Weather: NOAA/NWS active alerts
- Markets: Stooq snapshot endpoint
- News: Reuters world RSS feed
- Humanitarian: ReliefWeb reports API (requires approved `RELIEFWEB_APPNAME`)
- Aviation: OpenSky states endpoint
- Cyber: CISA Known Exploited Vulnerabilities feed
- Wildfires: NASA EONET open wildfire events
- Webcams:
  - Curated worldwide public webcam fallback
  - WSDOT cameras connector
  - Caltrans CCTV connector
  - Ontario 511 cameras connector
  - NZTA traffic cameras connector
  - Finland Digitraffic weathercams connector
  - Vancouver Open Data webcams connector
  - OHGO cameras connector
  - FAA WeatherCams connector

Each adapter has error handling and mock fallback data to keep the UI functional if a provider is unavailable.

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure environment:
   ```bash
   cp .env.example .env
   ```
   On Windows PowerShell:
   ```powershell
   Copy-Item .env.example .env
   ```
3. Sync DB schema:
   ```bash
   npm run db:push
   ```
4. Seed sample decks/rules:
   ```bash
   npm run db:seed
   ```
5. Run dev server:
   ```bash
   npm run dev
   ```
6. Open [http://localhost:3000](http://localhost:3000)

## Keyboard Shortcuts

- `A`: quick add widget
- `/`: focus global search
- `R`: refresh feeds

## Build Windows Executable (.exe)

1. Ensure database is initialized:
   ```bash
   npm run db:push
   npm run db:seed
   ```
2. Build Windows installer:
   ```bash
   npm run dist:win
   ```
3. If installer signing tools are blocked by local Windows policy, build a direct runnable app EXE:
   ```bash
   npm run dist:exe
   ```
4. Output artifacts:
   - `dist/OpenWatch-OSINT-Setup-0.1.0-x64.exe`
   - `dist/OpenWatch-OSINT-Portable-0.1.0-x64.exe`
   - `dist/win-unpacked/OpenWatch OSINT.exe`

## GitHub Releases

- Repo: `https://github.com/rlukenbaugh/openwatch-osint`
- Manual publish command:
  ```bash
  npm run publish:win
  ```

## GitHub Actions Desktop Releases

The repo includes a Windows release workflow at `.github/workflows/desktop-release.yml`.

Recommended release flow:

1. Bump the version in `package.json`.
2. Push a matching git tag such as `v0.1.1`, or trigger the workflow manually from GitHub Actions.
3. The workflow will:
   - run `npm ci`
   - lint the app
   - build and publish the signed Windows release
   - upload the portable `.exe`
   - apply polished GitHub release notes

Repository secrets required for signed CI releases:

- `CSC_LINK`
- `CSC_KEY_PASSWORD`

## Workspace Notes

- `/workspace` is the default landing page and acts as the one-screen OSINT launch deck.
- Mission presets are stored in SQLite and now seed with `Global Baseline`, `Transport And Cameras`, `Hazards And Alerts`, `Cyber Recon`, `Wildfire And Weather`, and `Crisis Monitor`.
- Local launcher settings for QGIS, SDRSharp, Virtual Radar Server, and Google Earth are editable from the workspace and stored in the source registry.
- Browser launch targets like MarineTraffic, VesselFinder, ADSBexchange, Sentinel Hub, NASA FIRMS, Zoom Earth, ReliefWeb, Shodan, and CISA advisories are managed from the same registry and can be launched directly from the app.
- Workspace mission views now include recent provider-run activity and latest source health directly in the deck.

## Final Build Checklist

- Run `npm run dist:win` from a clean working tree after removing old `dist`, `release`, and `electron-build` folders.
- Install the generated NSIS installer on a clean Windows machine or VM.
- Confirm Electron launches, the embedded Next server starts, and the app reaches the Alerts screen without showing a startup error dialog.
- Confirm seeded dashboards and alert rules are present in the packaged SQLite database on first launch.
- Open the Webcams screen and verify it can sync public providers without optional OHGO/FAA/OpenAI keys.
- Verify provider outages degrade gracefully: widgets still render, webcam fallbacks load, and the app remains usable.
- Record the final installer path from `dist/` and archive only the current release artifact set.

## Project Structure

```text
openwatch-osint/
  prisma/
    schema.prisma
    seed.ts
  src/
    app/
      dashboard/page.tsx
      map/page.tsx
      alerts/page.tsx
      api/
    components/
      layout/
      map/
      panels/
      ui/
      widgets/
    hooks/
    lib/
      adapters/
      ai/
      db/
      mock/
      services/
    stores/
    types/
```

## Architecture Notes

- Data ingestion is isolated in `src/lib/adapters/*`, enabling provider swaps without UI changes.
- `src/lib/services/eventAggregator.ts` unifies adapter output and performs short-lived caching.
- Global filtering happens server-side (`/api/events`) to keep widget/map inputs consistent.
- Dashboard layouts/widgets persist via Prisma in `Dashboard` rows (`layoutJson`, `widgetsJson`).
- Alert engine (`src/lib/services/alertEngine.ts`) evaluates rules against normalized events and writes in-app notifications.
- AI analyst endpoint (`/api/ai/ask`) accepts only currently visible events from the client and never queries external facts.
- Webcam connectors implement a shared adapter interface and sync into `WebcamSource`/`WebcamCheck` tables through `/api/webcams?sync=1`, while normal polling reads cached DB results.

## AI Behavior Guarantees (MVP)

- Responses are based only on provided in-memory event objects.
- If OpenAI key/model is absent or unavailable, deterministic local summarization is used.
- Source citations are always returned as URLs from the visible event set.

## Notes

- This MVP intentionally uses public/demo-safe sources only.
- Webcam monitoring is restricted to curated public/owner-permitted endpoints; no private-device scanning is supported.
- Webcam coverage is hybrid rather than truly global: a curated worldwide fallback is combined with a smaller set of regional government/open-data connectors.
- Some event geolocation is approximate when providers do not ship native country metadata.
- OHGO and FAA WeatherCams connectors may require API keys depending on provider access policy.
- Email/webhook alert delivery is stubbed for later phases.
- Authentication/roles are not implemented in this phase.

## Next Hardening Steps

- Add provider health/status visibility in the UI so sync failures are obvious without reading logs.
- Keep structured sync failure logging for provider fetches and packaged startup issues.
- Sign the Windows installer and add an update/distribution channel before broader release.
- Move from user-driven provider syncs toward scheduled background ingestion with explicit refresh controls in the UI.
