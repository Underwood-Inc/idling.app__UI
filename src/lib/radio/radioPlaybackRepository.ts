import sql from '@lib/db';
import {
  buildRadioPlaybackInfo,
  mergeRadioPlaybackPatch,
  parseRadioPlaybackState,
  type RadioPlaybackInfo,
  type RadioPlaybackPatchInput,
  type RadioPlaybackUserRow,
} from './radioPlaybackTypes';

export async function fetchRadioPlaybackInfoForUser(
  userId: number
): Promise<RadioPlaybackInfo> {
  const rows = await sql<RadioPlaybackUserRow[]>`
    SELECT radio_volume_sync_across_devices, radio_playback_state
    FROM users
    WHERE id = ${userId}
    LIMIT 1
  `;

  if (rows.length === 0) {
    return buildRadioPlaybackInfo(null);
  }

  return buildRadioPlaybackInfo(rows[0]);
}

type RadioPlaybackSqlJson = Parameters<typeof sql.json>[0];

function patchTouchesPlaybackState(patch: RadioPlaybackPatchInput): boolean {
  return (
    patch.stationName !== undefined ||
    patch.nowPlaying !== undefined ||
    patch.volume !== undefined
  );
}

async function writeRadioPlaybackStateForUser(
  userId: number,
  patch: RadioPlaybackPatchInput
): Promise<RadioPlaybackInfo> {
  if (patch.volumeSyncAcrossDevices !== undefined) {
    await sql`
      UPDATE users
      SET radio_volume_sync_across_devices = ${patch.volumeSyncAcrossDevices}
      WHERE id = ${userId}
    `;
  }

  if (!patchTouchesPlaybackState(patch)) {
    return fetchRadioPlaybackInfoForUser(userId);
  }

  const rows = await sql<RadioPlaybackUserRow[]>`
    SELECT radio_volume_sync_across_devices, radio_playback_state
    FROM users
    WHERE id = ${userId}
    LIMIT 1
  `;

  const volumeSync = rows[0]?.radio_volume_sync_across_devices ?? false;
  const current = parseRadioPlaybackState(rows[0]?.radio_playback_state ?? null);
  const next = mergeRadioPlaybackPatch(current, patch);

  if (patch.volume !== undefined && !volumeSync) {
    next.volume = current?.volume ?? null;
  }

  const playbackJson = JSON.parse(JSON.stringify(next)) as RadioPlaybackSqlJson;

  const updated = await sql<RadioPlaybackUserRow[]>`
    UPDATE users
    SET radio_playback_state = ${sql.json(playbackJson)}
    WHERE id = ${userId}
    RETURNING radio_volume_sync_across_devices, radio_playback_state
  `;

  return buildRadioPlaybackInfo(updated[0] ?? null);
}

/** Account save is best-effort — a failed PATCH must not break listening. */
export async function patchRadioPlaybackStateForUser(
  userId: number,
  patch: RadioPlaybackPatchInput
): Promise<RadioPlaybackInfo> {
  try {
    return await writeRadioPlaybackStateForUser(userId, patch);
  } catch (error) {
    console.error('[radio-playback] failed to save playback state', error);
    try {
      return await fetchRadioPlaybackInfoForUser(userId);
    } catch {
      return buildRadioPlaybackInfo(null);
    }
  }
}