---
title: AuthButtons (SignOut)
description: Server-action form for NextAuth sign-out
---

# AuthButtons

RSC-safe sign-out control using a server action (no `'use client'`).

## Exports

- `SignOut`

## SignOut

Optional `data-testid` (defaults to `AUTH_BUTTON_SELECTORS.SIGN_OUT`).

`<form action={signOutAction}>` — “Sign Out” submit.

Sign-in is **`ClientIdlingSsoSignIn`** (Idling org OTP) — not server forms.

## Styling

Imports `AuthButtons.css`; button class `auth-button`.

---

**Sources:** `src/app/components/auth-buttons/AuthButtons.tsx`, `src/app/components/auth-buttons/actions.ts`