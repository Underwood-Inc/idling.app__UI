import type { RadioNowPlayingInfo } from '@widgets/radio-player/radioPlayer.types';

export const DISCORD_ACTIVITY_TYPE_LISTENING = 2;
export const DISCORD_RADIO_ACTIVITY_NAME = 'Idling Radio';

export interface BuildRadioDiscordActivityPayloadInput {
  stationName: string;
  isPlaying: boolean;
  nowPlaying: RadioNowPlayingInfo;
}

export interface RadioDiscordActivityPayload {
  name: string;
  type: number;
  details: string | null;
  state: string | null;
  timestamps?: { start?: number };
}

const DISCORD_ACTIVITY_TEXT_MAX = 128;

function clipDiscordActivityText(value: string): string {
  if (value.length <= DISCORD_ACTIVITY_TEXT_MAX) {
    return value;
  }
  return `${value.slice(0, DISCORD_ACTIVITY_TEXT_MAX - 1)}…`;
}

export function buildRadioDiscordActivityPayload(
  input: BuildRadioDiscordActivityPayloadInput,
  listeningStartedAtMs?: number
): RadioDiscordActivityPayload {
  const stationName = input.stationName.trim() || 'Idling Radio';

  if (!input.isPlaying) {
    return {
      name: DISCORD_RADIO_ACTIVITY_NAME,
      type: DISCORD_ACTIVITY_TYPE_LISTENING,
      details: clipDiscordActivityText(stationName),
      state: 'Paused',
    };
  }

  const trackTitle = input.nowPlaying.title?.trim() || null;
  const trackArtist = input.nowPlaying.artist?.trim() || null;
  const display = input.nowPlaying.display?.trim() || null;

  let details: string;
  let state: string;

  if (trackTitle) {
    details = clipDiscordActivityText(trackTitle);
    state = clipDiscordActivityText(trackArtist ?? stationName);
  } else if (display) {
    details = clipDiscordActivityText(display);
    state = clipDiscordActivityText(stationName);
  } else {
    details = clipDiscordActivityText(stationName);
    state = 'Listening on Idling Radio';
  }

  const payload: RadioDiscordActivityPayload = {
    name: DISCORD_RADIO_ACTIVITY_NAME,
    type: DISCORD_ACTIVITY_TYPE_LISTENING,
    details,
    state,
  };

  if (typeof listeningStartedAtMs === 'number') {
    payload.timestamps = { start: listeningStartedAtMs };
  }

  return payload;
}