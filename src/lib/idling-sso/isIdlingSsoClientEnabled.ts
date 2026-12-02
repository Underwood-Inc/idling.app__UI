/**
 * Browser-safe flag for SSO UX (mirrors server `isIdlingSsoAuthEnabled`).
 * Set `NEXT_PUBLIC_AUTH_USE_IDLING_SSO=false` to restore legacy OAuth buttons in the client.
 */
export function isIdlingSsoClientEnabled(): boolean {
  return process.env.NEXT_PUBLIC_AUTH_USE_IDLING_SSO !== 'false';
}