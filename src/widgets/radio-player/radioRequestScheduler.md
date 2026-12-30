---
title: Radio request scheduler
description: Priority queue that aborts lower radio HTTP work and requeues it after play
---

# Radio request scheduler

Shared **port** (`RadioRequestScheduler`) plus **adapter** (`createRadioRequestScheduler`) for radio HTTP: play, account restore, catalog probes, now-playing, and playback PATCH. Ranks live in one Canon catalog so UI work always outranks background checks.

```mermaid
flowchart TD
  play["user: play / select"] -->|preempts| session["session: account hydration"]
  session -->|preempts| probes["background: probes, now-playing, debounced save"]
  play -->|AbortSignal| inflight["in-flight lower jobs abort"]
  inflight -->|requeue| wait["waiting queue"]
  play --> done["play fetch finishes"]
  done --> wait
```

## Priorities

| Id | Rank | Typical jobs |
| -- | ---- | ------------ |
| `user` | 100 | Playlist resolve for the selected station, settings PATCH |
| `session` | 50 | `/api/version` account radio snapshot |
| `background` | 10 | Catalog probes, ICY now-playing, debounced playback save |

Caller `AbortSignal` (unmount, new catalog pass) **does not** requeue. Scheduler preemption **does**, except during **`beginUserPlayback` / `endUserPlayback`** (play/select): session and background work is aborted, not requeued, and the pump does not start lower-priority jobs until playback is proved or released. Stream bind/resolve for play runs **inline** (not queued behind session hydration).

Same job `id` replaces in-flight work (latest play wins).

**Sources:** `createRadioRequestScheduler.ts`, `radioRequestPriorityCatalog.ts`, `getRadioRequestScheduler.ts`
