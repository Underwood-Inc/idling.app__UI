import { buildAuthProxyResponseWithSetCookies } from '@lib/auth-api/forwardAuthApiSetCookies';
import { resolveAuthApiLogoutServerUrl } from '@lib/auth-api/resolveAuthApiUpstreamUrl';
import { cookies } from 'next/headers';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

function buildCookieHeaderFromStore(
  jar: Awaited<ReturnType<typeof cookies>>
): string {
  return jar
    .getAll()
    .map((entry) => `${entry.name}=${entry.value}`)
    .join('; ');
}

/**
 * Server-assisted SSO logout: forwards HttpOnly cookies to auth.idling.app and
 * relays Set-Cookie clears to the browser (same pattern as the auth-api proxy).
 */
export async function POST(request: Request): Promise<Response> {
  const jar = await cookies();
  const cookieHeader = buildCookieHeaderFromStore(jar);
  let origin = request.headers.get('origin') ?? undefined;
  if (!origin) {
    const referer = request.headers.get('referer');
    if (referer) {
      try {
        origin = new URL(referer).origin;
      } catch {
        // ignore
      }
    }
  }

  const upstreamHeaders: HeadersInit = {
    accept: 'application/json',
    'content-type': 'application/json',
    cookie: cookieHeader,
  };
  if (origin) {
    upstreamHeaders.Origin = origin;
  }

  try {
    const upstream = await fetch(resolveAuthApiLogoutServerUrl(), {
      method: 'POST',
      headers: upstreamHeaders,
      body: '{}',
      cache: 'no-store',
    });

    return buildAuthProxyResponseWithSetCookies(upstream, request);
  } catch {
    return Response.json(
      { success: false, error: 'Upstream logout failed' },
      { status: 502 }
    );
  }
}