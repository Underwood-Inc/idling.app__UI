'use client';

import { useRadioPlayer } from '@lib/context/RadioPlayerContext';
import { updateUserPreferencesAction } from '@lib/actions/profile.actions';
import { queueRadioPlaybackPatch } from '@lib/radio/radioPlaybackClient';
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

      const result = await updateUserPreferencesAction(session.user.id, {
        radio_volume_sync_across_devices: next,
      });

      if (!result.success) {
        setError(result.error ?? 'Failed to update radio volume sync');
        setIsUpdating(false);
        return;
      }

      setEnvelope((prev) => ({
        volumeSyncAcrossDevices: next,
        state: prev?.state ?? null,
      }));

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