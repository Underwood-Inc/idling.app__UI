import { afterEach, describe, expect, test, vi } from 'vitest';
import { probeRadioStreamInBrowser } from './radioStreamProbe';

describe('probeRadioStreamInBrowser', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  test('when probing a direct Icecast URL, the catalog check uses fetch and does not construct Audio', async () => {
    const audioCtor = vi.fn();
    vi.stubGlobal('Audio', audioCtor);
    const fetchSpy = vi.fn(async () => {
      const body = new ReadableStream({
        start(controller) {
          controller.enqueue(new Uint8Array([0xff, 0xfb]));
        },
      });
      return new Response(body, { status: 200 });
    });
    vi.stubGlobal('fetch', fetchSpy);

    const result = await probeRadioStreamInBrowser(
      'https://kexp-mp3-128.streamguys1.com/kexp128.mp3'
    );

    expect(result).toEqual({ ok: true });
    expect(audioCtor).not.toHaveBeenCalled();
    expect(fetchSpy).toHaveBeenCalledTimes(1);
    expect(String(fetchSpy.mock.calls[0]?.[0])).toBe(
      'https://kexp-mp3-128.streamguys1.com/kexp128.mp3'
    );
  });

  test('when a live stream never returns before the timer, the station stays available', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(
        (_input: RequestInfo | URL, init?: RequestInit) =>
          new Promise((_resolve, reject) => {
            init?.signal?.addEventListener(
              'abort',
              () => {
                reject(new DOMException('The operation was aborted.', 'AbortError'));
              },
              { once: true }
            );
          })
      )
    );

    const result = await probeRadioStreamInBrowser(
      'https://kexp-mp3-128.streamguys1.com/kexp128.mp3',
      { timeoutMs: 20 }
    );

    expect(result).toEqual({ ok: true });
  });

  test('when a direct stream returns 404, the station is unreachable', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('missing', { status: 404 })));

    const result = await probeRadioStreamInBrowser(
      'https://kexp-mp3-128.streamguys1.com/kexp128.mp3'
    );

    expect(result).toEqual({ ok: false, reason: 'HTTP 404' });
  });

  test('when a direct stream is blocked by CORS, the station stays available', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => {
      throw new TypeError('Failed to fetch');
    }));

    const result = await probeRadioStreamInBrowser(
      'https://kexp-mp3-128.streamguys1.com/kexp128.mp3'
    );

    expect(result).toEqual({ ok: true });
  });

  test('when HLS returns 404 the station is unreachable, and a CORS failure stays available', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL) => {
        const url = String(input);
        if (url.includes('missing')) {
          return new Response('nope', { status: 404 });
        }
        throw new TypeError('Failed to fetch');
      })
    );

    const missing = await probeRadioStreamInBrowser('https://stream.example.com/missing.m3u8');
    expect(missing).toEqual({ ok: false, reason: 'HTTP 404' });

    const cors = await probeRadioStreamInBrowser('https://stream.example.com/live.m3u8');
    expect(cors.ok).toBe(true);
  });

  test('when a PLS playlist resolves, the File URL is probed with fetch not Audio', async () => {
    const audioCtor = vi.fn();
    vi.stubGlobal('Audio', audioCtor);
    const fetchSpy = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.endsWith('.pls')) {
        return new Response('[playlist]\nFile1=https://example.com/stream.mp3\n', { status: 200 });
      }
      return new Response(null, { status: 200 });
    });
    vi.stubGlobal('fetch', fetchSpy);

    const result = await probeRadioStreamInBrowser(
      'https://www.wefunkradio.com/play/radio.pls'
    );

    expect(result).toEqual({ ok: true });
    expect(audioCtor).not.toHaveBeenCalled();
    expect(fetchSpy.mock.calls.map((call) => String(call[0]))).toEqual([
      'https://www.wefunkradio.com/play/radio.pls',
      'https://example.com/stream.mp3',
    ]);
  });

  test('when playlist fetch fails with 502, the station stays available instead of being labeled unreachable', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('upstream down', { status: 502 })));

    const result = await probeRadioStreamInBrowser(
      'https://www.wefunkradio.com/play/radio.pls'
    );

    expect(result.ok).toBe(true);
  });

  test('when an in-flight catalog probe is aborted, the result is aborted not available', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(
        (_input: RequestInfo | URL, init?: RequestInit) =>
          new Promise((_resolve, reject) => {
            init?.signal?.addEventListener(
              'abort',
              () => {
                reject(new DOMException('The operation was aborted.', 'AbortError'));
              },
              { once: true }
            );
          })
      )
    );

    const controller = new AbortController();
    const pending = probeRadioStreamInBrowser(
      'https://kexp-mp3-128.streamguys1.com/kexp128.mp3',
      { signal: controller.signal, timeoutMs: 5000 }
    );
    controller.abort();

    await expect(pending).resolves.toEqual({ ok: false, reason: 'aborted' });
  });

  test('when an in-flight playlist probe is aborted, the result is aborted not available', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(
        (_input: RequestInfo | URL, init?: RequestInit) =>
          new Promise((_resolve, reject) => {
            init?.signal?.addEventListener(
              'abort',
              () => {
                reject(new DOMException('The operation was aborted.', 'AbortError'));
              },
              { once: true }
            );
          })
      )
    );

    const controller = new AbortController();
    const pending = probeRadioStreamInBrowser('https://www.wefunkradio.com/play/radio.pls', {
      signal: controller.signal,
      timeoutMs: 5000,
    });
    controller.abort();

    await expect(pending).resolves.toEqual({ ok: false, reason: 'aborted' });
  });

  test('when the catalog probe is aborted, fetch is not opened', async () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal('fetch', fetchSpy);
    const controller = new AbortController();
    controller.abort();

    const result = await probeRadioStreamInBrowser(
      'https://kexp-mp3-128.streamguys1.com/kexp128.mp3',
      { signal: controller.signal }
    );

    expect(result).toEqual({ ok: false, reason: 'aborted' });
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  test('when playlist text has no stream entry, the station is unreachable', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response('not a playlist', { status: 200 }))
    );

    const result = await probeRadioStreamInBrowser(
      'https://www.wefunkradio.com/play/radio.pls'
    );

    expect(result.ok).toBe(false);
    expect(result.reason).toMatch(/File entry/i);
  });
});
