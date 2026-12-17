import { describe, expect, test, vi, afterEach } from 'vitest';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('shouldRegisterSiteServiceWorker', () => {
  test('when user agent is a phone browser tab, does not register a worker', async () => {
    vi.stubGlobal('navigator', {
      userAgent:
        'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1',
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

    const { shouldRegisterSiteServiceWorker } = await import(
      './shouldRegisterSiteServiceWorker'
    );
    expect(shouldRegisterSiteServiceWorker()).toBe(false);
  });

  test('when display mode is standalone on phone, registers a worker', async () => {
    vi.stubGlobal('navigator', {
      userAgent:
        'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1',
    });

    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: (query: string) => ({
        matches: query.includes('standalone'),
        media: query,
        addEventListener: () => undefined,
        removeEventListener: () => undefined,
      }),
    });

    const { shouldRegisterSiteServiceWorker } = await import(
      './shouldRegisterSiteServiceWorker'
    );
    expect(shouldRegisterSiteServiceWorker()).toBe(true);
  });
});

describe('shouldReloadAfterMobileBrowserSwEvict', () => {
  test('when a controller was active or workers were unregistered, requests one-time reload', async () => {
    const { shouldReloadAfterMobileBrowserSwEvict } = await import(
      './shouldRegisterSiteServiceWorker'
    );

    expect(
      shouldReloadAfterMobileBrowserSwEvict({
        hadController: true,
        unregisteredCount: 0,
      })
    ).toBe(true);

    expect(
      shouldReloadAfterMobileBrowserSwEvict({
        hadController: false,
        unregisteredCount: 1,
      })
    ).toBe(true);

    expect(
      shouldReloadAfterMobileBrowserSwEvict({
        hadController: false,
        unregisteredCount: 0,
      })
    ).toBe(false);
  });
});