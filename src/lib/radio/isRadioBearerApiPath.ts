/** Radio API prefixes that accept desktop Bearer auth at the route gate (see `requireRadioCustomerSession`). */
export const RADIO_BEARER_API_PREFIXES = ['/api/radio/', '/api/user/radio-playback'] as const;

export function isRadioBearerApiPath(pathname: string): boolean {
  return RADIO_BEARER_API_PREFIXES.some((prefix) => pathname.startsWith(prefix));
}

export function hasBearerAuthorizationHeader(authorizationHeader: string | null): boolean {
  if (!authorizationHeader) {
    return false;
  }
  return /^Bearer\s+\S+/i.test(authorizationHeader);
}