'use client';

import { syncDiscordRadioPresenceFromHandle } from '@lib/discord/syncDiscordRadioPresence';
import type { RadioPlayerHandle } from '@widgets/radio-player/radioPlayer.types';
import { useEffect } from 'react';

export interface UseDiscordRadioPresenceOptions {
  handle: RadioPlayerHandle | null;
  shareNowPlayingOnDiscord: boolean;
  pollIntervalMs?: number;
}

export function useDiscordRadioPresence({
  handle,
  shareNowPlayingOnDiscord,
  pollIntervalMs = 400,
}: UseDiscordRadioPresenceOptions): void {
  useEffect(() => {
    if (!handle) {
      return undefined;
    }

    const sync = () => {
      void syncDiscordRadioPresenceFromHandle(handle, shareNowPlayingOnDiscord);
    };

    sync();
    const timer = window.setInterval(sync, pollIntervalMs);
    return () => {
      window.clearInterval(timer);
    };
  }, [handle, pollIntervalMs, shareNowPlayingOnDiscord]);
}