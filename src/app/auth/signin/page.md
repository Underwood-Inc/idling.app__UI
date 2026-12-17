---
title: Sign-in page
description: Server route for Idling org OTP sign-in
---

# Sign-in page (`/auth/signin`)

Async Server Component.

## Search params (`Promise<SignInSearchParams>`)

| Param | Use |
|-------|-----|
| `redirect` | Post-auth destination; default `NAV_PATHS.ROOT` |
| `error` | Reserved — OAuth errors are not used for site auth |
| `provider` | Reserved |
| `reason` | Reserved |

## Auth flow

1. `await auth()` — if session exists:
   - With `redirect` → `redirect(params.redirect)`
   - Without → `redirect(NAV_PATHS.ROOT)`
2. Else → `SignInPageClient` with `ClientIdlingSsoSignIn` and `redirectTo`

## Key imports

`PageContainer`, `SignInPageClient`.

---

**Sources:** `src/app/auth/signin/page.tsx`