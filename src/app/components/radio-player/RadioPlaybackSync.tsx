'use client';

import { useRadioPlayer } from '@lib/context/RadioPlayerContext';
import { useApiWrapperData } from '@lib/hooks/useApiWrapperData';
import { queueRadioPlaybackPatch } from '@lib/radio/radioPlaybackClient';
import { getRadioRequestScheduler } from '@widgets/radio-player/getRadioRequestScheduler';
import type { RadioPlaybackInfo } from '@lib/radio/radioPlaybackTypes';
import {
  radioPlaybackHydrationAtom,
  radioPlaybackInfoAtom,
} from '@lib/state/radioPlaybackAtom';
import { setRadioPersistenceBridge } from '@widgets/radio-player/radioPersistenceBridge';
import type { RadioNowPlayingInfo } from '@widgets/radio-player/radioPlayer.types';
import { useAtom } from 'jotai';
import { useSession } from 'next-auth/react';
import { useEffect, useRef } from 'react';

function nowPlayingFingerprint(info: RadioNowPlayingInfo): string {
  return [info.title, info.artist, info.display, info.streamTitle]
    .map((part) => part ?? '')
    .join('|');
}

function snapshotFromInfo(info: RadioPlaybackInfo | null): RadioPlaybackInfo | null {
  if (!info) {
    return null;
  }
  return {
    volumeSyncAcrossDevices: info.volumeSyncAcrossDevices,
    state: info.state ? { ...info.state, nowPlaying: info.state.nowPlaying ? { ...info.state.nowPlaying } : null } : null,
  };
}

export function RadioPlaybackSync() {
  const { status } = useSession();
  const { stationDefinitions } = useRadioPlayer();
  const [envelope, setEnvelope] = useAtom(radioPlaybackInfoAtom);
  const [hydration, setHydration] = useAtom(radioPlaybackHydrationAtom);
  const envelopeRef = useRef<RadioPlaybackInfo | null>(null);
  /** First server snapshot this session — used only for mount-time UI restore. */
  const mountSnapshotRef = useRef<RadioPlaybackInfo | null>(null);
  const mountSnapshotCapturedRef = useRef(false);
  const lastNowPlayingSentRef = useRef<string>('');
  const stationNames = useRef(new Set<string>());
  const sessionStatusRef = useRef(status);
  sessionStatusRef.current = status;
  envelopeRef.current = envelope;

  useEffect(() => {
    stationNames.current = new Set(stationDefinitions.map((s) => s.name));
  }, [stationDefinitions]);

  const seedNowPlayingPatchFingerprint = (info: RadioPlaybackInfo | null) => {
    const np = info?.state?.nowPlaying;
    if (!np) {
      return;
    }
    lastNowPlayingSentRef.current = nowPlayingFingerprint({
      streamTitle: np.streamTitle,
      artist: np.artist,
      title: np.title,
      display: np.display,
    });
  };

  const captureMountSnapshot = (info: RadioPlaybackInfo) => {
    if (mountSnapshotCapturedRef.current) {
      return;
    }
    mountSnapshotCapturedRef.current = true;
    mountSnapshotRef.current = snapshotFromInfo(info);
    seedNowPlayingPatchFingerprint(mountSnapshotRef.current);
    setHydration({ kind: 'ready' });
  };

  useApiWrapperData((data) => {
    if (!data.radioPlaybackInfo) {
      return;
    }
    envelopeRef.current = data.radioPlaybackInfo;
    setEnvelope(data.radioPlaybackInfo);
    if (sessionStatusRef.current === 'authenticated') {
      captureMountSnapshot(data.radioPlaybackInfo);
    }
  });

  useEffect(() => {
    if (status === 'loading') {
      return;
    }

    if (status !== 'authenticated') {
      mountSnapshotCapturedRef.current = false;
      mountSnapshotRef.current = null;
      envelopeRef.current = null;
      setEnvelope(null);
      setHydration({ kind: 'guest' });
      setRadioPersistenceBridge(null);
      return;
    }

    setHydration({ kind: 'pending' });
    mountSnapshotCapturedRef.current = false;
    mountSnapshotRef.current = null;

    let cancelled = false;
    const hydrationAbort = new AbortController();

    void getRadioRequestScheduler()
      .schedule({
        id: 'radio:account-hydration',
        priority: 'session',
        signal: hydrationAbort.signal,
        run: (signal) =>
          globalThis.fetch('/api/version', {
            credentials: 'include',
            signal,
            headers: { 'X-Background-Request': 'true' },
          }),
      })
      .then(async (response) => {
        if (cancelled) {
          return;
        }
        if (response.ok) {
          try {
            const { extractAndProcessWrapperData } = await import(
              '@lib/hooks/useApiWrapperData'
            );
            extractAndProcessWrapperData(await response.json());
          } catch {
            /* ignore */
          }
        }
        if (!cancelled && !mountSnapshotCapturedRef.current) {
          mountSnapshotCapturedRef.current = true;
          mountSnapshotRef.current = null;
          setHydration({ kind: 'ready' });
        }
      })
      .catch(() => {
        if (!cancelled && !mountSnapshotCapturedRef.current) {
          mountSnapshotCapturedRef.current = true;
          mountSnapshotRef.current = null;
          setHydration({ kind: 'ready' });
        }
      });

    return () => {
      cancelled = true;
      hydrationAbort.abort();
    };
  }, [status, setEnvelope, setHydration]);

  useEffect(() => {
    if (status !== 'authenticated') {
      return;
    }

    // resolveInitial* uses mount snapshot only — never pushes live envelope into the player.
    setRadioPersistenceBridge({
      resolveInitialStation: (localSaved) => {
        const info = mountSnapshotRef.current;
        const serverStation = info?.state?.stationName ?? null;
        if (serverStation && stationNames.current.has(serverStation)) {
          return serverStation;
        }
        return localSaved;
      },
      resolveInitialVolume: (localVolume) => {
        const info = mountSnapshotRef.current;
        if (
          info?.volumeSyncAcrossDevices &&
          typeof info.state?.volume === 'number'
        ) {
          return info.state.volume;
        }
        return localVolume;
      },
      resolveInitialNowPlaying: () => {
        const np = mountSnapshotRef.current?.state?.nowPlaying;
        if (!np) {
          return null;
        }
        const hasText =
          Boolean(np.display?.trim()) ||
          Boolean(np.title?.trim()) ||
          Boolean(np.artist?.trim()) ||
          Boolean(np.streamTitle?.trim());
        if (!hasText) {
          return null;
        }
        return {
          streamTitle: np.streamTitle,
          artist: np.artist,
          title: np.title,
          display: np.display,
        };
      },
      shouldPersistVolumeLocally: () => !Boolean(envelopeRef.current?.volumeSyncAcrossDevices),
      onStationChanged: (stationName) => {
        queueRadioPlaybackPatch({ stationName });
      },
      onNowPlayingChanged: (nowPlaying) => {
        const fingerprint = nowPlayingFingerprint(nowPlaying);
        if (fingerprint === lastNowPlayingSentRef.current) {
          return;
        }
        lastNowPlayingSentRef.current = fingerprint;
        queueRadioPlaybackPatch({
          nowPlaying: {
            streamTitle: nowPlaying.streamTitle,
            artist: nowPlaying.artist,
            title: nowPlaying.title,
            display: nowPlaying.display,
          },
        });
      },
      onVolumeChanged: (level) => {
        if (!envelopeRef.current?.volumeSyncAcrossDevices) {
          return;
        }
        queueRadioPlaybackPatch({ volume: level });
      },
    });

    return () => {
      setRadioPersistenceBridge(null);
    };
  }, [status, hydration.kind, envelope?.volumeSyncAcrossDevices]);

  return null;
}