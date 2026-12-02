import type { AuthEnSignInProviderLabelsCopy } from '$i18n-source/auth.en';

export function resolveAuthProviderLabel(
  providers: AuthEnSignInProviderLabelsCopy,
  providerId?: string
): string {
  const id = (providerId ?? 'oauth').toLowerCase();
  if (id === 'google') {
    return providers.google;
  }
  if (id === 'twitch') {
    return providers.twitch;
  }
  return providers.oauth;
}