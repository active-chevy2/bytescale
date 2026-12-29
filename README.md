# ByteScale

[![Deploy with OpenShip](https://openship.io/deploy.svg)](https://openship.io/deploy?repo=b3duZXIvcmVwbw)

<a href="https://www.aihonestybadge.com" target="_blank" rel="noopener"><img src="https://www.aihonestybadge.com/badges/ai-generated-small.svg" alt="AI Generated" height="20"></a>

> This content has been generated with the assistance of AI. We kindly ask that anyone who feels uncomfortable with AI or its users to please refrain from engaging. Thank you for your understanding.

A clean, dark-mode Digital Data Unit Converter built as a single-file HTML app with Tailwind CSS and served by Nginx in Docker.

## Features

- **Live conversion** across all 22 units simultaneously (no Convert button needed).
- **Exact base-unit maths** using `BigInt` rational conversion to bits first (`1 B = 8 b`).
- **Four unit systems plus base units:**
  - Base: `b`, `B`
  - Decimal Bytes (SI, `1,000ⁿ`): `KB`, `MB`, `GB`, `TB`, `PB`
  - Binary Bytes (IEC, `1,024ⁿ`): `KiB`, `MiB`, `GiB`, `TiB`, `PiB`
  - Decimal Bits (SI, `1,000ⁿ`): `Kb`, `Mb`, `Gb`, `Tb`, `Pb`
  - Binary Bits (IEC, `1,024ⁿ`): `Kib`, `Mib`, `Gib`, `Tib`, `Pib`
- **Quick Presets** for real-world scenarios (`100 Mbps Internet`, `1 TB Hard Drive`, `16 GiB RAM`, `4.7 GB DVD`, `1 Gbps Fibre`, `512 GiB SSD`).
- **One-click Copy** buttons with `"Copied!"` tooltip feedback (copies raw numeric values without commas, with HTTP/LAN clipboard fallback).
- **Collapsible "How it works" legend** explaining `B` vs `b` and `1,000` vs `1,024`.
- **Zero build step** — open `public/index.html` directly in any browser or deploy with Docker.

## Structure

- `public/index.html` — single-file app (HTML, Tailwind CSS via CDN, minimal custom CSS, embedded vanilla JS).
- `public/favicon.svg` — site icon.
- `Dockerfile` — builds the Nginx Alpine image with health checks and safe file permissions.
- `docker-compose.yml` — runs the container with read-only root filesystem hardening and log rotation.
- `nginx.conf` — configures gzip compression, HTTP security headers (CSP allowing Tailwind CDN), caching, `/health` checks, and SPA fallback routing.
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
