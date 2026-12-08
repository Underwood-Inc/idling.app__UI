export interface RadioNowPlayingSnapshot {
  streamTitle: string | null;
  artist: string | null;
  title: string | null;
  display: string | null;
}

export interface RadioPlaybackStateRecord {
  stationName: string | null;
  nowPlaying: RadioNowPlayingSnapshot | null;
  volume: number | null;
  updatedAt: string;
}

export interface RadioPlaybackInfo {
  volumeSyncAcrossDevices: boolean;
  state: RadioPlaybackStateRecord | null;
}

export interface RadioPlaybackPatchInput {
  stationName?: string;
  nowPlaying?: RadioNowPlayingSnapshot | null;
  volume?: number;
  volumeSyncAcrossDevices?: boolean;
}

export interface RadioPlaybackUserRow {
  radio_volume_sync_across_devices: boolean;
  radio_playback_state: unknown;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function parseNowPlaying(value: unknown): RadioNowPlayingSnapshot | null {
  if (!isRecord(value)) {
    return null;
  }

  return {
    streamTitle: typeof value.streamTitle === 'string' ? value.streamTitle : null,
    artist: typeof value.artist === 'string' ? value.artist : null,
    title: typeof value.title === 'string' ? value.title : null,
    display: typeof value.display === 'string' ? value.display : null,
  };
}

export function parseRadioPlaybackState(raw: unknown): RadioPlaybackStateRecord | null {
  if (!isRecord(raw)) {
    return null;
  }

  const updatedAt = typeof raw.updatedAt === 'string' ? raw.updatedAt : null;
  if (!updatedAt) {
    return null;
  }

  const stationName =
    typeof raw.stationName === 'string' && raw.stationName.trim().length > 0
      ? raw.stationName.trim()
      : null;

  let volume: number | null = null;
  if (typeof raw.volume === 'number' && Number.isFinite(raw.volume)) {
    volume = Math.min(1, Math.max(0, raw.volume));
  }

  const nowPlaying =
    raw.nowPlaying === null || raw.nowPlaying === undefined
      ? null
      : parseNowPlaying(raw.nowPlaying);

  return {
    stationName,
    nowPlaying,
    volume,
    updatedAt,
  };
}

export function buildRadioPlaybackInfo(row: RadioPlaybackUserRow | null): RadioPlaybackInfo {
  if (!row) {
    return {
      volumeSyncAcrossDevices: false,
      state: null,
    };
  }

  return {
    volumeSyncAcrossDevices: Boolean(row.radio_volume_sync_across_devices),
    state: parseRadioPlaybackState(row.radio_playback_state),
  };
}

export function mergeRadioPlaybackPatch(
  current: RadioPlaybackStateRecord | null,
  patch: RadioPlaybackPatchInput
): RadioPlaybackStateRecord {
  const base: RadioPlaybackStateRecord = current ?? {
    stationName: null,
    nowPlaying: null,
    volume: null,
    updatedAt: new Date(0).toISOString(),
  };

  return {
    stationName: patch.stationName !== undefined ? patch.stationName : base.stationName,
    nowPlaying: patch.nowPlaying !== undefined ? patch.nowPlaying : base.nowPlaying,
    volume: patch.volume !== undefined ? Math.min(1, Math.max(0, patch.volume)) : base.volume,
    updatedAt: new Date().toISOString(),
  };
}