---
title: useRadioStationFavorites
description: React hook for cloud-backed radio station favorites with IndexedDB cache
---

# useRadioStationFavorites

Client hook backing favorite stars in the radio player.

## Returns (`UseRadioStationFavoritesResult`)

| Field | Type | Role |
| ----- | ---- | ---- |
| `favoriteStationNames` | `string[]` | Ordered favorite station keys |
| `favoriteStationNameSet` | `Set<string>` | Derived via `createRadioStationFavoriteNameSet` |
| `favoritesLoaded` | `boolean` | Initial IndexedDB read finished |
| `isFavorite` | `(name) => boolean` | Membership check |
| `toggleFavorite` | `(name) => Promise<void>` | Persists via `setRadioStationFavorite` |

## Lifecycle

Waits until NextAuth session resolution finishes before loading or toggling (avoids treating signed-in users as guests while `status === 'loading'`). When signed in, loads from `/api/radio/favorites/stations` and refreshes IndexedDB cache. Guests still use IndexedDB only. `toggleFavorite` uses the same epoch guard as song favorites so a late cloud list fetch cannot undo an in-flight star toggle.

---

**Sources:** `src/lib/hooks/useRadioStationFavorites.ts`, `@widgets/radio-player/radioStationFavoritesIndexedDb`