# ByteScale

[![Deploy with OpenShip](https://openship.io/deploy.svg)](https://openship.io/deploy?repo=b3duZXIvcmVwbw)

<a href="https://www.aihonestybadge.com" target="_blank" rel="noopener"><img src="https://www.aihonestybadge.com/badges/ai-generated-small.svg" alt="AI Generated" height="20"></a>

> This content has been generated with the assistance of AI. We kindly ask that anyone who feels uncomfortable with AI or its users to please refrain from engaging. Thank you for your understanding.

A dark-mode Digital Data Unit Converter built with plain HTML, CSS, and vanilla JavaScript — zero external dependencies, zero build step — served by Nginx in Docker.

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
- **One-click Copy** buttons with `"Copied"` feedback (copies raw numeric values without commas, with HTTP/LAN/`file://` clipboard fallback).
- **Keyboard shortcut** (`/`) to focus the value input, plus click-to-switch on any unit label.
- **Collapsible Reference** section covering `B` vs `b`, SI vs IEC, and `BigInt` precision.
- **Strict CSP** (`script-src 'self'; style-src 'self'; img-src 'self';`) with no third-party CDNs or inline scripts.

## Structure

- `public/index.html` — semantic HTML shell.
- `public/styles.css` — design tokens, neutral dark theme, responsive grid layout, and tooltip styles.
- `public/app.js` — `BigInt` rational conversion, formatting, clipboard helper, presets, and accessible popover logic.
- `public/favicon.svg` — site icon.
- `Dockerfile` — builds the Nginx Alpine image with health checks and safe file permissions.
- `docker-compose.yml` — runs the container with read-only root filesystem hardening and log rotation.
- `nginx.conf` — configures gzip compression, strict CSP and security headers, caching, `/health` checks, and SPA fallback routing.
- `.env.example` — provides optional environment variables such as `HOST_PORT`.

## Run locally

Open `public/index.html` directly in your browser, or run it with Docker:

```bash
docker compose up -d --build
```

Open `http://localhost:8080` in your browser, or check `http://localhost:8080/health`.

## Customise port

Copy `.env.example` to `.env` and change `HOST_PORT` if port `8080` is already in use:

```bash
cp .env.example .env
```

## Stop locally

```bash
docker compose down
```
