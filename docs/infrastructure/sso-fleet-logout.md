---
title: SSO fleet logout (cross-app sign-out)
description: How logout on any *.idling.app app should sign out idling.app and siblings.
---

# SSO fleet logout

## Problem

Org SSO (`auth_token` on `.idling.app`) and **NextAuth** on idling.app are separate sessions. Logging out on mods, SSS, or flags could clear SSO while idling.app still showed a signed-in user (especially after reload).

## Repos and PRs

| Repo | Change | Status |
|------|--------|--------|
| [strixun-stream-suite](https://github.com/Underwood-Inc/strixun-stream-suite) | `otp-auth-service` logout clears cookies for `ALLOWED_ORIGINS` **and** the browser `Origin` host ([PR #42](https://github.com/Underwood-Inc/strixun-stream-suite/pull/42), **1.1.2**) | Merged; deploy `auth.idling.app` |
| strixun-stream-suite | Fleet logout follow-up: `Origin` on `@strixun/auth-store` logout, client-host cookie clear (**1.1.3**) | Open PR (fleet logout) |
| [idling.app__UI](https://github.com/Underwood-Inc/idling.app__UI) | Sign-out UX, SSO logout proxy, NextAuth gate on `/auth/me`, remote reconcile ([PR #409](https://github.com/Underwood-Inc/idling.app__UI/pull/409)) | Open; VPS deploy after merge |
| strixun-stream-suite | SSS duplicate UI mount guard | Merged ([PR #43](https://github.com/Underwood-Inc/strixun-stream-suite/pull/43)); Pages deploy |

## Deploy checklist

1. **auth.idling.app** — merge strixun otp-auth PR; run deploy-manager `deploy_otp_auth` (or push to `master`).
2. **GitHub Pages** — stream suite / SSS (`sss.idling.app`) after mount fix on `master`.
3. **idling.app VPS** — merge UI PR #409; run app deploy + Postgres migration `0063` for radio sync (separate feature).

## Verify

1. Sign in on idling.app and `https://sss.idling.app`.
2. Sign out on SSS only.
3. Hard reload idling.app → signed out (`GET /api/auth-api/auth/me` → 401).
4. Sign in again; sign out on idling.app → signed out on SSS after refresh/focus.

Bridge detail: [Idling SSO bridge](../authentication/idling-sso-bridge.mdx).