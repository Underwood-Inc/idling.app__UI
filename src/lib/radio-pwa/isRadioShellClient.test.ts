import { describe, expect, test, vi, beforeEach, afterEach } from 'vitest';

describe('isRadioShellClient', () => {
  beforeEach(() => {
    Object.defineProperty(document, 'cookie', {
      writable: true,
      value: 'idling-radio-pwa=standalone',
    });
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: () => ({
        matches: false,
        media: '',
        addEventListener: () => undefined,
        removeEventListener: () => undefined,
      }),
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  test('when only the PWA context cookie is present in a regular browser tab, shell client is false', async () => {
    const { isRadioShellClient } = await import('./isRadioShellClient');
    expect(isRadioShellClient()).toBe(false);
  });

  test('when display mode is standalone, shell client is true', async () => {
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: (query: string) => ({
        matches: query.includes('standalone'),
        media: query,
        addEventListener: () => undefined,
        removeEventListener: () => undefined,
      }),
    });

    const { isRadioShellClient } = await import('./isRadioShellClient');
    expect(isRadioShellClient()).toBe(true);
  });
});