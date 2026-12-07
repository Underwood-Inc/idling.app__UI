import { fetchIdlingSsoBridgeEmailWithSession } from './resolveIdlingSsoServerSession';
import type { IdlingAuthNextauthBridgeResponse } from './types';

export interface FetchIdlingSsoBridgeEmailInput {
  cookieHeader: string | null | undefined;
}

export async function fetchIdlingSsoBridgeEmail({
  cookieHeader,
}: FetchIdlingSsoBridgeEmailInput): Promise<IdlingAuthNextauthBridgeResponse | null> {
  return fetchIdlingSsoBridgeEmailWithSession({ cookieHeader });
}