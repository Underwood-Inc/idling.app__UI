export const IDLING_AUTH_API_DEFAULT_UPSTREAM = 'https://auth.idling.app';

export function resolveAuthApiUpstreamUrl(): string {
  const configured =
    process.env.AUTH_API_URL?.trim() ||
    process.env.NEXT_PUBLIC_AUTH_API_URL?.trim();
  if (configured) {
    return configured.replace(/\/+$/, '');
  }
  return IDLING_AUTH_API_DEFAULT_UPSTREAM;
}

/** Browser-facing same-origin base (OTP client calls this in production). */
export function resolveAuthApiPublicBaseUrl(): string {
  const override = process.env.NEXT_PUBLIC_AUTH_API_PROXY_PATH?.trim();
  if (override) {
    return override.replace(/\/+$/, '');
  }
  return '/api/auth-api';
}

/** SSO is primary unless explicitly disabled (`AUTH_USE_IDLING_SSO=false`). */
export function isIdlingSsoAuthEnabled(): boolean {
  return process.env.AUTH_USE_IDLING_SSO !== 'false';
}