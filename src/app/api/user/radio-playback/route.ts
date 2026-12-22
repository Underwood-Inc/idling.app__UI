import { withUniversalEnhancements } from '@lib/api/withUniversalEnhancements';
import { requireRadioCustomerSession } from '@lib/radio/requireRadioCustomerSession';
import { patchRadioPlaybackStateForUser } from '@lib/radio/radioPlaybackRepository';
import type {
  RadioNowPlayingSnapshot,
  RadioPlaybackPatchInput,
} from '@lib/radio/radioPlaybackTypes';
import { NextRequest, NextResponse } from 'next/server';

export interface PatchRadioPlaybackBody {
  stationName?: string;
  nowPlaying?: RadioNowPlayingSnapshot | null;
  volume?: number;
  volumeSyncAcrossDevices?: boolean;
}

function parsePatchBody(raw: unknown): RadioPlaybackPatchInput | null {
  if (!raw || typeof raw !== 'object') {
    return null;
  }

  const body = raw as PatchRadioPlaybackBody;
  const patch: RadioPlaybackPatchInput = {};

  if (typeof body.stationName === 'string') {
    patch.stationName = body.stationName.trim() || undefined;
  }

  if (body.nowPlaying !== undefined) {
    patch.nowPlaying = body.nowPlaying;
  }

  if (typeof body.volume === 'number' && Number.isFinite(body.volume)) {
    patch.volume = body.volume;
  }

  if (typeof body.volumeSyncAcrossDevices === 'boolean') {
    patch.volumeSyncAcrossDevices = body.volumeSyncAcrossDevices;
  }

  if (Object.keys(patch).length === 0) {
    return null;
  }

  return patch;
}

async function patchHandler(req: NextRequest): Promise<NextResponse> {
  try {
    const gate = await requireRadioCustomerSession(req);
    if (!gate.ok) {
      return gate.response;
    }
    const userId = gate.userId;

    let json: unknown;
    try {
      json = await req.json();
    } catch {
      return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
    }

    const patch = parsePatchBody(json);
    if (!patch) {
      return NextResponse.json({ error: 'No valid fields' }, { status: 400 });
    }

    const radioPlaybackInfo = await patchRadioPlaybackStateForUser(userId, patch);

    return NextResponse.json({ radioPlaybackInfo });
  } catch (error) {
    console.error('[radio-playback] PATCH failed', error);
    return NextResponse.json(
      {
        radioPlaybackInfo: { volumeSyncAcrossDevices: false, state: null },
      },
      { status: 200 }
    );
  }
}

export const PATCH = withUniversalEnhancements(patchHandler);