---
title: NoCacheStatus
description: Operator footer control that clears site data via resetOperatorSiteCaches
---

# NoCacheStatus

Default export “No Cache” footer with a single 🧹 action — delegates to `resetOperatorSiteCaches()` (secure sign-out, purge, SW/cache wipe; **no document reload**).

## UI

Shows “No Cache” with live indicator; button disabled while `isClearing`.

## Auth

Same path as `SmartCacheStatus` clear action: `signOut({ redirect: false })`, `purgeUserScopedClientStorage`, `performSecureLogout`.

---

**Sources:** `src/app/components/cache-status/NoCacheStatus.tsx`, `src/lib/site-cache/resetOperatorSiteCaches.ts`