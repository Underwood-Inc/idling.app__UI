---
title: NavSignInLink
description: Localized sign-in link for nav surfaces
---

# NavSignInLink

Client sign-in entry used in desktop `NavAuth` and mobile drawer footers. Opens **`SignInModalContent`** in the overlay (same as radio account menu); does not client-navigate to `/auth/signin` on plain click. Modifier-click still uses `href` for a new tab to the full sign-in page.

## Exports

- `NavSignInLink` — optional `onClick?: () => void`

## Behavior

- `href` → `NAV_PATHS.SIGNIN` (via `InstantLink`) for accessibility and modifier opens.
- Plain click: `preventDefault` + `useSignInModal()` — `InstantLink` must respect `defaultPrevented`.
- Visible label: `ll.auth.signInNav()` from `useIdlingLocale()`.
- When `onClick` is passed (mobile drawer), runs after opening the modal so the drawer can dismiss.
- `data-testid` from `NAV_SELECTORS.SIGN_IN_LINK`.

No auth state branching — unsigned users see this link; signed-in chrome uses other `NavAuth` children.

---

**Sources:** `src/app/components/nav/NavSignInLink.tsx`, `src/app/components/ui/InstantLink.tsx`, `src/lib/routes`, `src/lib/test-selectors/components/nav.selectors`