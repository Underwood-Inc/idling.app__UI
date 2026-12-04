import { afterEach, describe, expect, test } from 'vitest';
import {
  IDLING_AUTH_API_DEFAULT_UPSTREAM,
  isIdlingSsoAuthEnabled,
  resolveAuthApiMeServerUrl,
  resolveAuthApiNextauthBridgeServerUrl,
  resolveAuthApiPublicBaseUrl,
  resolveAuthApiUpstreamUrl,
} from './resolveAuthApiUpstreamUrl';

const ENV_KEYS = [
  'AUTH_API_URL',
  'NEXTAUTH_URL',
  'NEXT_PUBLIC_AUTH_API_URL',
  'NEXT_PUBLIC_AUTH_API_PROXY_PATH',
  'AUTH_USE_IDLING_SSO',
] as const;

function clearAuthEnv(): void {
  for (const key of ENV_KEYS) {
    delete process.env[key];
  }
}

describe('resolveAuthApiUpstreamUrl', () => {
  afterEach(() => {
    clearAuthEnv();
  });

  test('defaults to auth.idling.app upstream', () => {
    expect(resolveAuthApiUpstreamUrl()).toBe(IDLING_AUTH_API_DEFAULT_UPSTREAM);
  });

  test('strips trailing slashes from AUTH_API_URL', () => {
    process.env.AUTH_API_URL = 'https://auth.example.test///';
    expect(resolveAuthApiUpstreamUrl()).toBe('https://auth.example.test');
  });

  test('resolveAuthApiPublicBaseUrl defaults to same-origin proxy', () => {
    expect(resolveAuthApiPublicBaseUrl()).toBe('/api/auth-api');
  });

  test('isIdlingSsoAuthEnabled is on unless AUTH_USE_IDLING_SSO=false', () => {
    expect(isIdlingSsoAuthEnabled()).toBe(true);
    process.env.AUTH_USE_IDLING_SSO = 'false';
    expect(isIdlingSsoAuthEnabled()).toBe(false);
  });

  test('resolveAuthApiMeServerUrl hits auth worker directly even when NEXTAUTH_URL is set', () => {
    process.env.NEXTAUTH_URL = 'https://idling.app';
    process.env.AUTH_API_URL = 'https://auth.example.test';
    expect(resolveAuthApiMeServerUrl()).toBe('https://auth.example.test/auth/me');
  });

  test('resolveAuthApiMeServerUrl defaults to auth.idling.app', () => {
    expect(resolveAuthApiMeServerUrl()).toBe(
      `${IDLING_AUTH_API_DEFAULT_UPSTREAM}/auth/me`
    );
  });

  test('resolveAuthApiNextauthBridgeServerUrl hits auth worker directly', () => {
    process.env.AUTH_API_URL = 'https://auth.example.test';
    expect(resolveAuthApiNextauthBridgeServerUrl()).toBe(
      'https://auth.example.test/auth/session/nextauth-bridge'
    );
  });
});