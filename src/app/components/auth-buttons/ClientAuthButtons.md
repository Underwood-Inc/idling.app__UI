---
title: ClientAuthButtons
description: Client sign-out with secure cache clearing
---

# ClientAuthButtons

`'use client'` sign-out used in nav and radio account menu.

## Exports

- `ClientSignOut`

## ClientSignOut

`useSecureLogout()` — org `logoutIdlingAuthSession`, NextAuth `signOut({ redirect: false })`, `purgeUserScopedClientStorage`, `performSecureLogout`.

## Sign-in

Use **`ClientIdlingSsoSignIn`** (OTP) everywhere; there is no client Google/Twitch button.

---

**Sources:** `src/app/components/auth-buttons/ClientAuthButtons.tsx`