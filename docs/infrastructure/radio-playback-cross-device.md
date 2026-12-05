# Cross-device Idling Radio playback

Signed-in users can persist Idling Radio station, last known track metadata, and (optionally) volume on the account. Guests keep browser `localStorage` only.

## Data

Migration `migrations/0063-radio-playback-cross-device.sql`:

- `users.radio_playback_state` (JSONB): `stationName`, `nowPlaying`, `volume`, `updatedAt`
- `users.radio_volume_sync_across_devices` (boolean): when true, volume follows account state instead of per-device `localStorage`

## API

- **Envelope:** every JSON response wrapped with `withUniversalEnhancements` / `withUniversalEnhancementsNoRateLimit` includes `radioPlaybackInfo` for the session user (guests get `volumeSyncAcrossDevices: false`, `state: null`).
- **PATCH** ` /api/user/radio-playback` — merge fields into `radio_playback_state` (volume ignored server-side when sync toggle is off).

## Client behavior

1. **Mount snapshot** — First `radioPlaybackInfo` per signed-in session seeds station, track line, and volume (if sync on). The engine mounts only after this snapshot is ready (or `/api/version` fails, then local fallback).
2. **No mid-session steering** — Later envelope updates refresh the Jotai atom (settings, future features) but do not call `setStation` / `setVolume` on the running player.
3. **Outbound sync** — User-driven station, now playing, and volume changes debounce to PATCH (~450ms).
4. **Settings** — Behavior → “Idling Radio volume” toggles `radio_volume_sync_across_devices` via `updateUserPreferencesAction`.

## Deploy checklist

1. Apply migration `0063` on Postgres before relying on the feature.
2. Ship UI + API together on `feat/radio-playback-cross-device-sync`.