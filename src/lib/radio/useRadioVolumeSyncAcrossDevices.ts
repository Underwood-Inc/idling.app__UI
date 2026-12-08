'use client';

import { useRadioPlayer } from '@lib/context/RadioPlayerContext';
import {
  commitRadioPlaybackPatch,
  queueRadioPlaybackPatch,
} from '@lib/radio/radioPlaybackClient';
import { radioPlaybackInfoAtom } from '@lib/state/radioPlaybackAtom';
import { useAtom } from 'jotai';
import { useSession } from 'next-auth/react';
import { useCallback, useState } from 'react';

export function useRadioVolumeSyncAcrossDevices() {
  const { data: session, status } = useSession();
  const { handle } = useRadioPlayer();
  const [envelope, setEnvelope] = useAtom(radioPlaybackInfoAtom);
  const [error, setError] = useState<string | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);

  const enabled = Boolean(envelope?.volumeSyncAcrossDevices);
  const canSync = status === 'authenticated' && Boolean(session?.user?.id);

  const setEnabled = useCallback(
    async (next: boolean) => {
      if (!session?.user?.id) {
        return;
      }

      setIsUpdating(true);
      setError(null);

      const info = await commitRadioPlaybackPatch({
        volumeSyncAcrossDevices: next,
      });

      if (!info) {
        setError('Failed to update radio volume sync');
        setIsUpdating(false);
        return;
      }

      setEnvelope(info);

      if (next && handle) {
        queueRadioPlaybackPatch({ volume: handle.getVolume() });
      }

      setIsUpdating(false);
    },
    [session?.user?.id, setEnvelope, handle]
  );

  return {
    enabled,
    setEnabled,
    canSync,
    isUpdating,
    error,
  };
}