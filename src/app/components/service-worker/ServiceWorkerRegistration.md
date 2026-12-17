---
title: ServiceWorkerRegistration
description: Production service worker lifecycle and cache hygiene
---

# ServiceWorkerRegistration

Client `useEffect` after `window` `load` (skipped in development and in Tauri):

1. **Mobile browser tabs** — `shouldRegisterSiteServiceWorker()` is false: `evictSiteServiceWorkers()`, then an optional one-time reload if a legacy worker was controlling the page (see `shouldReloadAfterMobileBrowserSwEvict`).
2. **Standalone PWA / desktop** — register `/sw.js` once (`scope: '/'`, `updateViaCache: 'none'`). No visibility/focus hooks.

Uses structured logging via `createLogger` (disabled by default).

---

**Sources:** `src/app/components/service-worker/ServiceWorkerRegistration.tsx`, `@lib/radio-pwa/shouldRegisterSiteServiceWorker`