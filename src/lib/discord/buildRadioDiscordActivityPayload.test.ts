// @vitest-environment node
import { describe, expect, test } from 'vitest';

import {
  buildRadioDiscordActivityPayload,
  DISCORD_ACTIVITY_TYPE_LISTENING,
  DISCORD_RADIO_ACTIVITY_NAME,
} from './buildRadioDiscordActivityPayload';

describe('buildRadioDiscordActivityPayload', () => {
  test('when playback is paused, activity shows station and Paused state', () => {
    const activity = buildRadioDiscordActivityPayload({
      stationName: 'KXLU',
      isPlaying: false,
      nowPlaying: { streamTitle: null, artist: null, title: null, display: null },
    });

    expect(activity).toMatchObject({
      name: DISCORD_RADIO_ACTIVITY_NAME,
      type: DISCORD_ACTIVITY_TYPE_LISTENING,
      details: 'KXLU',
      state: 'Paused',
    });
    expect(activity.timestamps).toBeUndefined();
  });

  test('when track metadata exists, details and state map title and artist', () => {
    const activity = buildRadioDiscordActivityPayload(
      {
        stationName: 'WFMU',
        isPlaying: true,
        nowPlaying: {
          streamTitle: 'Artist - Song',
          artist: 'Artist',
          title: 'Song',
          display: 'Artist — Song',
        },
      },
      1_700_000_000_000
    );

    expect(activity.details).toBe('Song');
    expect(activity.state).toBe('Artist');
    expect(activity.timestamps?.start).toBe(1_700_000_000_000);
  });

  test('when only display text exists, station name becomes state', () => {
    const activity = buildRadioDiscordActivityPayload({
      stationName: 'Radio France',
      isPlaying: true,
      nowPlaying: {
        streamTitle: 'Live set',
        artist: null,
        title: null,
        display: 'Live set',
      },
    });

    expect(activity.details).toBe('Live set');
    expect(activity.state).toBe('Radio France');
    expect(activity.type).toBe(DISCORD_ACTIVITY_TYPE_LISTENING);
  });
});