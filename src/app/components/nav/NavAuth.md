---
title: NavAuth
description: Server auth for desktop nav with client reactive layer
---

# NavAuth

Async **server** component: `auth()` (or `session` from parent `Nav`) on every request.

Renders **`NavAuthReactive`** with `initialSession` so first paint matches SSR and OTP/modal sign-in updates via `useSession` without `router.refresh()` or document reload.

| Layer | Role |
|-------|------|
| `NavAuth` (server) | `await auth()` — security + correct HTML on first load |
| `NavAuthReactive` (client) | `resolveNavClientSession` — subscribes after hydration |

**Sources:** `NavAuth.tsx`, `NavAuthReactive.tsx`, `resolveNavClientSession.ts`