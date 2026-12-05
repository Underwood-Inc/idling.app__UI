export interface RequestCookieLike {
  name: string;
  value: string;
}

export function buildRequestCookieHeader(cookies: RequestCookieLike[]): string {
  return cookies.map((entry) => `${entry.name}=${entry.value}`).join('; ');
}