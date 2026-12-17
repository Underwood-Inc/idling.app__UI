---
title: Auth callback page
description: NextAuth error and redirect handling on /auth/callback
---

# Auth callback (`/auth/callback`)

Client `AuthCallbackContent` renders success redirect or error UI.

## Errors

- `OAuthAccountNotLinked` — simplified conflict UI (sign-in via Idling OTP + support); no OAuth unlink flow.
- Other NextAuth error codes — generic callback copy and links home / sign-in.

Sign-in path is **`/auth/signin`** with `ClientIdlingSsoSignIn` only.

---

**Sources:** `src/app/auth/callback/AuthCallbackContent.tsx`, `src/app/auth/callback/page.tsx`