/**
 * Same-origin credential proxy (pattern from @strixun/api-framework).
 * Forwards Cookie / Authorization to auth.idling.app and optionally Set-Cookie on login.
 */

const CREDENTIAL_HEADERS = new Set(['cookie', 'authorization', 'content-type', 'accept']);

export interface CredentialProxyOptions {
  forwardSetCookie?: boolean;
}

export function registrableDomainForHost(hostname: string): string {
  const host = hostname.toLowerCase().split(':')[0];
  if (host === 'localhost' || host === '127.0.0.1') {
    return 'localhost';
  }
  const parts = host.split('.');
  if (parts.length === 1) {
    return host;
  }
  return `.${parts.slice(-2).join('.')}`;
}

export function parseSetCookieDomain(setCookie: string): string | null {
  const match = setCookie.match(/;\s*Domain=([^;]+)/i);
  return match ? match[1].trim().toLowerCase() : null;
}

export function setCookieMatchesRequester(setCookie: string, requesterRegistrable: string): boolean {
  const cookieDomain = parseSetCookieDomain(setCookie);
  if (!cookieDomain) {
    return requesterRegistrable === 'localhost';
  }
  const normalizedCookie = cookieDomain.startsWith('.') ? cookieDomain : `.${cookieDomain}`;
  const normalizedRequester = requesterRegistrable.startsWith('.')
    ? requesterRegistrable.toLowerCase()
    : `.${requesterRegistrable.toLowerCase()}`;
  return normalizedCookie === normalizedRequester;
}

export function collectUpstreamSetCookies(source: Headers): string[] {
  if (typeof source.getSetCookie === 'function') {
    const cookies = source.getSetCookie();
    if (cookies.length > 0) {
      return cookies;
    }
  }
  const combined = source.get('Set-Cookie');
  if (!combined) {
    return [];
  }
  return combined.includes('\n')
    ? combined.split('\n').map((part) => part.trim()).filter(Boolean)
    : [combined.trim()].filter(Boolean);
}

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

function appendSetCookiesForRequester(source: Headers, target: Headers, request: Request): number {
  const requesterRoot = registrableDomainForHost(getRequesterHostname(request));
  const upstream = collectUpstreamSetCookies(source);
  let forwarded = 0;
  for (const cookie of upstream) {
    if (setCookieMatchesRequester(cookie, requesterRoot)) {
      target.append('Set-Cookie', cookie);
      forwarded += 1;
    }
  }
  return forwarded;
}

export async function proxyRequestWithCredentials(
  request: Request,
  targetUrl: string,
  options: CredentialProxyOptions = {}
): Promise<Response> {
  const { forwardSetCookie = false } = options;

  const headers = new Headers();
  request.headers.forEach((value, key) => {
    if (CREDENTIAL_HEADERS.has(key.toLowerCase())) {
      headers.set(key, value);
    }
  });

  const init: RequestInit = {
    method: request.method,
    headers,
  };
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    init.body = request.body;
    (init as RequestInit & { duplex?: 'half' }).duplex = 'half';
  }

  const response = await fetch(targetUrl, init);

  const responseHeaders = new Headers();
  response.headers.forEach((value, key) => {
    if (key.toLowerCase() !== 'set-cookie') {
      responseHeaders.set(key, value);
    }
  });
  const origin = request.headers.get('Origin');
  if (origin) {
    responseHeaders.set('Access-Control-Allow-Origin', origin);
    responseHeaders.set('Access-Control-Allow-Credentials', 'true');
  }

  if (forwardSetCookie) {
    appendSetCookiesForRequester(response.headers, responseHeaders, request);
  }

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers: responseHeaders,
  });
}