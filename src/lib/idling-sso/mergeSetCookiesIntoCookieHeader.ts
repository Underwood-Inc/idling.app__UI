export interface SetCookieNameValue {
  name: string;
  value: string;
}

export function parseSetCookieNameValue(setCookie: string): SetCookieNameValue | null {
  const first = setCookie.split(';')[0]?.trim();
  if (!first) {
    return null;
  }
  const eq = first.indexOf('=');
  if (eq <= 0) {
    return null;
  }
  return {
    name: first.slice(0, eq),
    value: first.slice(eq + 1),
  };
}

/** Apply upstream Set-Cookie pairs onto a forwardable Cookie header for the next hop. */
export function mergeSetCookiesIntoCookieHeader(
  cookieHeader: string,
  setCookies: string[]
): string {
  const map = new Map<string, string>();
  for (const part of cookieHeader.split(';')) {
    const trimmed = part.trim();
    if (!trimmed) {
      continue;
    }
    const eq = trimmed.indexOf('=');
    if (eq <= 0) {
      continue;
    }
    map.set(trimmed.slice(0, eq), trimmed.slice(eq + 1));
  }
  for (const setCookie of setCookies) {
    const pair = parseSetCookieNameValue(setCookie);
    if (pair) {
      map.set(pair.name, pair.value);
    }
  }
  return Array.from(map.entries())
    .map(([name, value]) => `${name}=${value}`)
    .join('; ');
}