---
title: auth-buttons actions
description: Server action for secure server-side sign-out
---

# auth-buttons / actions

`'use server'` module.

## Exports

### `signOutAction()`

Security-oriented server logout:

- Logs audit messages (eslint-allowed `console`).
- `signOut({ redirectTo: NAV_PATHS.ROOT })` from `src/lib/auth`.
- Imports `getSecureCacheBustingHeaders()` for client coordination (headers not settable from server actions directly).
- Rethrows on failure for client handling.

## Client pairing

Comprehensive browser cache clearing is expected from `ClientSignOut` / secure logout utilities, not from this file alone.

---

**Sources:** `src/app/components/auth-buttons/actions.ts`