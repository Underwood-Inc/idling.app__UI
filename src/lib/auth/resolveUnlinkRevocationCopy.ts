import type {
  AuthEnUnlinkRevocationCopy,
  AuthEnUnlinkRevocationProviderCopy,
} from '$i18n-source/auth.en';

export function resolveUnlinkRevocationCopy(
  revocation: AuthEnUnlinkRevocationCopy,
  providerId: string
): AuthEnUnlinkRevocationProviderCopy {
  const id = providerId.toLowerCase();
  if (id === 'google') {
    return revocation.google;
  }
  if (id === 'twitch') {
    return revocation.twitch;
  }
  return revocation.default;
}