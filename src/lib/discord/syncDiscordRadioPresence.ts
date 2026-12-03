import type { DiscordSDK } from '@discord/embedded-app-sdk';
import type { RadioPlayerHandle } from '@widgets/radio-player/radioPlayer.types';

import {
  buildRadioDiscordActivityPayload,
  DISCORD_RADIO_ACTIVITY_NAME,
} from './buildRadioDiscordActivityPayload';
import { getDiscordApplicationClientId } from './getDiscordApplicationClientId';
import { isDiscordActivityEmbedContext } from './isDiscordActivityEmbedContext';
import type { DiscordActivityTokenResponseBody } from './discordActivityToken.types';

export type DiscordRadioPresenceConnectionState =
  | 'idle'
  | 'connecting'
  | 'ready'
  | 'unavailable'
  | 'failed';

interface DiscordRadioPresenceRuntime {
  sdk: DiscordSDK | null;
  connectionState: DiscordRadioPresenceConnectionState;
  connectPromise: Promise<DiscordSDK | null> | null;
  listeningStartedAtMs: number | null;
  lastPayloadFingerprint: string;
}

const runtime: DiscordRadioPresenceRuntime = {
  sdk: null,
  connectionState: 'idle',
  connectPromise: null,
  listeningStartedAtMs: null,
  lastPayloadFingerprint: '',
};

function canAttemptDiscordRadioPresence(): boolean {
  return Boolean(getDiscordApplicationClientId()) && isDiscordActivityEmbedContext();
}

async function exchangeDiscordActivityCode(code: string): Promise<string | null> {
  const response = await fetch('/api/discord/activity-token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code }),
  });

  if (!response.ok) {
    return null;
  }

  const payload = (await response.json()) as DiscordActivityTokenResponseBody;
  return payload.access_token ?? null;
}

async function connectDiscordRadioPresenceSdk(): Promise<DiscordSDK | null> {
  if (!canAttemptDiscordRadioPresence()) {
    runtime.connectionState = 'unavailable';
    return null;
  }

  if (runtime.connectionState === 'ready' && runtime.sdk) {
    return runtime.sdk;
  }

  if (runtime.connectPromise) {
    return runtime.connectPromise;
  }

  const clientId = getDiscordApplicationClientId();
  if (!clientId) {
    runtime.connectionState = 'unavailable';
    return null;
  }

  runtime.connectionState = 'connecting';

  runtime.connectPromise = (async () => {
    try {
      const { DiscordSDK } = await import('@discord/embedded-app-sdk');
      const discordSdk = new DiscordSDK(clientId);
      await discordSdk.ready();

      const { code } = await discordSdk.commands.authorize({
        client_id: clientId,
        response_type: 'code',
        state: '',
        prompt: 'none',
        scope: ['identify', 'rpc.activities.write'],
      });

      const accessToken = await exchangeDiscordActivityCode(code);
      if (!accessToken) {
        runtime.connectionState = 'failed';
        return null;
      }

      await discordSdk.commands.authenticate({ access_token: accessToken });

      runtime.sdk = discordSdk;
      runtime.connectionState = 'ready';
      return discordSdk;
    } catch {
      runtime.connectionState = 'failed';
      runtime.sdk = null;
      return null;
    } finally {
      runtime.connectPromise = null;
    }
  })();

  return runtime.connectPromise;
}

function fingerprintActivityPayload(
  enabled: boolean,
  stationName: string,
  isPlaying: boolean,
  display: string | null
): string {
  return JSON.stringify({ enabled, stationName, isPlaying, display });
}

export async function syncDiscordRadioPresenceFromHandle(
  handle: RadioPlayerHandle,
  shareNowPlayingOnDiscord: boolean
): Promise<void> {
  if (!shareNowPlayingOnDiscord) {
    runtime.listeningStartedAtMs = null;
  }

  if (!shareNowPlayingOnDiscord) {
    const disableFingerprint = 'shareNowPlayingOnDiscord:false';
    if (runtime.lastPayloadFingerprint === disableFingerprint) {
      return;
    }
    runtime.lastPayloadFingerprint = disableFingerprint;

    if (runtime.sdk && runtime.connectionState === 'ready') {
      try {
        await runtime.sdk.commands.setActivity({
          activity: {
            name: DISCORD_RADIO_ACTIVITY_NAME,
            type: 0,
            details: 'Idling Radio',
            state: 'Listening',
          },
        });
      } catch {
        // Ignore presence clear failures.
      }
    }
    return;
  }

  if (!canAttemptDiscordRadioPresence()) {
    return;
  }

  const sdk = await connectDiscordRadioPresenceSdk();
  if (!sdk) {
    return;
  }

  const stationName = handle.getStation();
  const isPlaying = handle.isPlaying();
  const nowPlaying = handle.getNowPlaying();

  const fingerprint = fingerprintActivityPayload(
    true,
    stationName,
    isPlaying,
    nowPlaying.display
  );
  if (fingerprint === runtime.lastPayloadFingerprint) {
    return;
  }
  runtime.lastPayloadFingerprint = fingerprint;

  if (isPlaying) {
    if (runtime.listeningStartedAtMs === null) {
      runtime.listeningStartedAtMs = Date.now();
    }
  } else {
    runtime.listeningStartedAtMs = null;
  }

  const activity = buildRadioDiscordActivityPayload(
    { stationName, isPlaying, nowPlaying },
    isPlaying ? (runtime.listeningStartedAtMs ?? undefined) : undefined
  );

  try {
    await sdk.commands.setActivity({ activity });
  } catch {
  }
}

/** Test hook — resets module singleton state between unit tests. */
export function resetDiscordRadioPresenceRuntimeForTests(): void {
  runtime.sdk = null;
  runtime.connectionState = 'idle';
  runtime.connectPromise = null;
  runtime.listeningStartedAtMs = null;
  runtime.lastPayloadFingerprint = '';
}