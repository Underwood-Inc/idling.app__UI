---
title: Idling Radio Desktop
description: Tauri 2 shell for standalone Idling Radio alongside the web PWA
---

# Idling Radio Desktop

**What this is:** **`apps/idling-radio-desktop`** — Tauri 2 + **local Vite SPA** (hello-desktop titlebar pattern). OTP via Rust → auth worker; Bearer tokens for `/api/radio/*`. Player UI vendored per `COPY-MANIFEST.md`. System tray + frameless chrome; stubs: OS media session and Discord RPC in Rust.

## Runtime entry

- **Package:** `apps/idling-radio-desktop/package.json`
- **Tauri:** `apps/idling-radio-desktop/src-tauri/tauri.conf.json` — identifier `com.strixun.idling-radio`
- **Dev:** `pnpm tauri:dev` in app folder, or `pnpm dev:idling-radio-desktop` from `__CODE` root

## Relation to idling.app

Playback UI source lives in **`idling.app__UI`** (`src/app/components/radio-player/`, PWA shell). The desktop app **copies** that tree per `apps/idling-radio-desktop/COPY-MANIFEST.md` — it does not load the marketing site in a webview.

Native auth: [`docs/authentication/radio-desktop-native-auth.mdx`](../../../docs/authentication/radio-desktop-native-auth.mdx). API gate: `requireRadioCustomerSession`.

---

**Sources (audited):** `apps/idling-radio-desktop/package.json`, `apps/idling-radio-desktop/src-tauri/tauri.conf.json`, `apps/idling-radio-desktop/README.md`