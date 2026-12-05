import { auth } from '@lib/auth';
import { fetchRadioPlaybackInfoForUser } from '@lib/radio/radioPlaybackRepository';
import type { RadioPlaybackInfo } from '@lib/radio/radioPlaybackTypes';
import { NextRequest, NextResponse } from 'next/server';

type ApiHandler = (
  req: NextRequest,
  ctx?: unknown
) => Promise<Response | NextResponse> | Response | NextResponse;

const GUEST_RADIO_PLAYBACK: RadioPlaybackInfo = {
  volumeSyncAcrossDevices: false,
  state: null,
};

export function withRadioPlaybackInfo(handler: ApiHandler) {
  return async (req: NextRequest, ctx?: unknown) => {
    const response = await handler(req, ctx);

    const contentType = response.headers.get('content-type');
    if (!contentType?.includes('application/json')) {
      return response;
    }

    try {
      const session = await auth();
      let radioPlaybackInfo: RadioPlaybackInfo = GUEST_RADIO_PLAYBACK;

      if (session?.user?.id) {
        const userId = parseInt(session.user.id, 10);
        if (!Number.isNaN(userId)) {
          radioPlaybackInfo = await fetchRadioPlaybackInfoForUser(userId);
        }
      }

      const responseBody = await response.json();
      const enhancedResponse = {
        ...responseBody,
        radioPlaybackInfo,
      };

      return NextResponse.json(enhancedResponse, {
        status: response.status,
        headers: response.headers,
      });
    } catch (error) {
      console.error('Error adding radio playback info to response:', error);
      return response;
    }
  };
}