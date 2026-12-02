# Vendored `@strixun/otp-login` (React dist)

Committed build output for production deploys **without** a sibling `strixun-stream-suite-git` checkout or npm registry package.

## Source

| Field | Value |
|-------|--------|
| Monorepo | `strixun-stream-suite-git` |
| Package | `packages/otp-login` |
| Source commit | `440c2b252756628ddb5f31d7512dc15aed613308` |
| Build command | `pnpm build:react` (from `packages/otp-login`) |

## What is vendored

Only the React distribution under `dist/react/`:

- `index.js` — re-exports `OtpLogin`
- `otp-login.js` / `otp-login.cjs` — bundled component + core logic
- `otp-login.css` — bundled styles (import in app, not SCSS source)
- `index.d.ts` + `bundled-types.d.ts` — TypeScript surface

## Refresh workflow (maintainers)

```powershell
cd c:\Users\mamop\Documents\__CODE\strixun-stream-suite-git\packages\otp-login
pnpm build:react
```

Copy `..\..\dist\otp-login\react\*` into this folder’s `dist/react/`, update the commit hash above, then `pnpm install` in idling.app__UI.

## Consumption (idling.app)

Per upstream `README.md` — **import from dist only**:

```ts
import { OtpLogin } from '@strixun/otp-login/dist/react';
import type { LoginSuccessData } from '@strixun/otp-login/dist/react';
import '@strixun/otp-login/dist/react/otp-login.css';
```

Reference implementation: `apps/flags-admin/src/App.tsx` in the source monorepo.