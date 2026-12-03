'use client';

import {
  DEFAULT_RADIO_CONTROL_BAR_PREFERENCES,
  loadRadioControlBarPreferences,
  saveRadioControlBarPreferences,
  type RadioControlBarPreferences,
} from '@lib/radio/radioControlBarPreferences';
import { useSession } from 'next-auth/react';
import { useCallback, useEffect, useState } from 'react';

export interface UseRadioControlBarPreferencesResult {
  preferences: RadioControlBarPreferences;
  setShowBpm: (show: boolean) => void;
  setShareNowPlayingOnDiscord: (share: boolean) => void;
}

export function useRadioControlBarPreferences(): UseRadioControlBarPreferencesResult {
  const { data: session, status } = useSession();
  const userId = status === 'authenticated' ? session?.user?.id ?? null : null;
  const storageUserId = userId;

  const [preferences, setPreferences] = useState<RadioControlBarPreferences>(
    () => DEFAULT_RADIO_CONTROL_BAR_PREFERENCES
  );

  useEffect(() => {
    setPreferences(loadRadioControlBarPreferences(storageUserId));
  }, [storageUserId]);

  const setShowBpm = useCallback(
    (show: boolean) => {
      setPreferences((current) => {
        const next: RadioControlBarPreferences = { ...current, showBpm: show };
        saveRadioControlBarPreferences(storageUserId, next);
        return next;
      });
    },
    [storageUserId]
  );

  const setShareNowPlayingOnDiscord = useCallback(
    (share: boolean) => {
      setPreferences((current) => {
        const next: RadioControlBarPreferences = {
          ...current,
          shareNowPlayingOnDiscord: share,
        };
        saveRadioControlBarPreferences(storageUserId, next);
        return next;
      });
    },
    [storageUserId]
  );

  return { preferences, setShowBpm, setShareNowPlayingOnDiscord };
}