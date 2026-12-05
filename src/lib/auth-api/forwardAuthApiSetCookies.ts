import {
  collectUpstreamSetCookies,
  registrableDomainForHost,
  setCookieMatchesRequester,
} from './credentialProxy';

function getRequesterHostname(request: Request): string {
  const host = request.headers.get('Host');
  if (host) {
    return host.split(':')[0].toLowerCase();
  }
  const origin = request.headers.get('Origin');
  if (origin) {
    try {
      return new URL(origin).hostname.toLowerCase();
    } catch {
      // ignore
    }
  }
  try {
    return new URL(request.url).hostname.toLowerCase();
  } catch {
    return '';
  }
}

export interface BuildAuthProxyResponseInit {
  status?: number;
  statusText?: string;
}

/** Copy upstream JSON (or body) and forward Set-Cookie lines that match the browser host. */
export function buildAuthProxyResponseWithSetCookies(
  upstream: Response,
  request: Request,
  init: BuildAuthProxyResponseInit = {}
): Response {
  const requesterRoot = registrableDomainForHost(getRequesterHostname(request));
  const responseHeaders = new Headers();
  upstream.headers.forEach((value, key) => {
    if (key.toLowerCase() !== 'set-cookie') {
      responseHeaders.set(key, value);
    }
  });

  for (const cookie of collectUpstreamSetCookies(upstream.headers)) {
    if (setCookieMatchesRequester(cookie, requesterRoot)) {
      responseHeaders.append('Set-Cookie', cookie);
    }
  }

  return new Response(upstream.body, {
    status: init.status ?? upstream.status,
    statusText: init.statusText ?? upstream.statusText,
    headers: responseHeaders,
  });
}