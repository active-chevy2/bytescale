# ByteScale

[![Deploy with OpenShip](https://openship.io/deploy.svg)](https://openship.io/deploy?repo=b3duZXIvcmVwbw)

<a href="https://www.aihonestybadge.com" target="_blank" rel="noopener"><img src="https://www.aihonestybadge.com/badges/ai-generated-small.svg" alt="AI Generated" height="20"></a>

> This content has been generated with the assistance of AI. We kindly ask that anyone who feels uncomfortable with AI or its users to please refrain from engaging. Thank you for your understanding.

A digital data unit converter built with plain HTML, CSS, and vanilla JavaScript. It has zero external dependencies and zero build step, and it is served by Nginx in Docker.

## Features

- **Live conversion** across all 22 units simultaneously.
- **Exact base-unit maths** using `BigInt` rational conversion to bits first (`1 B = 8 b`).
- **Four unit systems plus base units:**
  - Base: `b`, `B`
  - Decimal Bytes (SI, `1,000ⁿ`): `KB`, `MB`, `GB`, `TB`, `PB`
  - Binary Bytes (IEC, `1,024ⁿ`): `KiB`, `MiB`, `GiB`, `TiB`, `PiB`
  - Decimal Bits (SI, `1,000ⁿ`): `Kb`, `Mb`, `Gb`, `Tb`, `Pb`
  - Binary Bits (IEC, `1,024ⁿ`): `Kib`, `Mib`, `Gib`, `Tib`, `Pib`
- **Quick presets** (`100 Mb`, `1 TB`, `16 GiB`, `4.7 GB`, `1 Gb`, `512 GiB`) with contextual tooltips.
- **One-click Copy** buttons with `"Copied"` feedback. They copy raw numeric values without commas, with HTTP, LAN and `file://` clipboard fallbacks.
- **Keyboard shortcut** (`/`) to focus the value input, plus click-to-switch on any unit label.
- **Auto, Light and Dark themes.** Auto follows the system setting by default.
- **Collapsible Reference** section covering `B` vs `b`, SI vs IEC, and `BigInt` precision.
- **Offline support and automatic updates.** A service worker keeps the app working offline and gives visitors the latest release without manual cache clearing (on HTTPS or `localhost`).
- **125% UI scale**, controlled by a single token in `styles.css`.
- **Strict CSP** (`script-src 'self'; style-src 'self'; img-src 'self';`) with no third-party CDNs and no inline scripts.

## Structure

- `public/index.html`: semantic HTML shell.
- `public/styles.css`: design tokens (including `--ui-scale`), neutral light and dark themes, responsive grid layout, and tooltip styles.
- `public/app.js`: `BigInt` rational conversion, formatting, clipboard helper, presets, and accessible popover logic.
- `public/theme-init.js`: applies the saved theme before the first paint, so there is no flash of the wrong theme.
- `public/sw.js`: service worker with a versioned cache, network-first fetching, old cache clean-up, and an offline fallback.
- `public/sw-register.js`: registers the service worker on page load (secure contexts only).
- `public/favicon.svg`: site icon.
- `Dockerfile`: builds the Nginx Alpine image with health checks and safe file permissions.
- `docker-compose.yml`: runs the container with read-only root filesystem hardening and log rotation.
- `nginx.conf`: gzip, strict CSP and security headers, caching rules (`/sw.js` is never cached), `/health` checks, and SPA fallback routing.
- `.env.example`: optional environment variables such as `HOST_PORT`.

## Run locally

Run it with Docker (recommended, because the service worker needs HTTPS or `localhost`):

```bash
docker compose up -d --build
```

Open `http://localhost:8080` in your browser, or check `http://localhost:8080/health`.

To run it without Docker, serve the `public/` folder from a local server:

```bash
cd public
python3 -m http.server 8000
```

Then open `http://localhost:8000`.

> Opening `public/index.html` directly (`file://`) still works for conversions, but the service worker and offline support will not run.

## Customise port

Copy `.env.example` to `.env` and change `HOST_PORT` if port `8080` is already in use:

```bash
cp .env.example .env
```

## Customise UI scale

The whole UI is scaled by one token at the top of `:root` in `public/styles.css`:

```css
--ui-scale: 1.25; /* 125% */
```

Set it to `1` for the original 100% size, or to any other value such as `1.125`.

## Offline and updates

After the first visit, the service worker stores the app files in the browser. When a visitor is online, the app always fetches the newest files and updates the stored copy. When they are offline, the stored copy is used.

Each release needs a new cache version, otherwise visitors keep the old files.

## Release checklist

1. Change `VERSION` in `public/sw.js`, for example from `"bytescale-v1"` to `"bytescale-v2"`.
2. If you add, rename or remove a file in `public/`, update the `ASSETS` list in `public/sw.js` to match.
3. Deploy with `docker compose up -d --build`.
4. Reload the page once. Old caches are removed automatically when the new version activates.

## Testing offline

1. Open the site in Chrome or Edge.
2. Press F12, then go to **Application → Service Workers**. `sw.js` should show as **activated and running**.
3. Tick **Offline**, then reload. The converter should still load and work.

## Stop locally

```bash
docker compose down
```
