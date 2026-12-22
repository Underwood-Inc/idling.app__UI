import { afterEach, describe, expect, test, vi } from 'vitest';
import { probeRadioStreamInBrowser } from './radioStreamProbe';

describe('probeRadioStreamInBrowser', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  test('when probing a direct Icecast URL, the catalog check does not create Audio or wait on a timer', async () => {
    const audioCtor = vi.fn();
    vi.stubGlobal('Audio', audioCtor);
    const fetchSpy = vi.fn();
    vi.stubGlobal('fetch', fetchSpy);

    const result = await probeRadioStreamInBrowser(
      'https://kexp-mp3-128.streamguys1.com/kexp128.mp3'
    );

    expect(result).toEqual({ ok: true });
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(audioCtor).not.toHaveBeenCalled();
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

  test('when a PLS playlist resolves, the station is available without opening Audio on the File URL', async () => {
    const audioCtor = vi.fn();
    vi.stubGlobal('Audio', audioCtor);
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response('[playlist]\nFile1=https://example.com/stream.mp3\n', { status: 200 }))
    );

    const result = await probeRadioStreamInBrowser(
      'https://www.wefunkradio.com/play/radio.pls'
    );

    expect(result).toEqual({ ok: true });
    expect(audioCtor).not.toHaveBeenCalled();
  });

  test('when playlist fetch fails with 502, the station stays available instead of being labeled unreachable', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('upstream down', { status: 502 })));

    const result = await probeRadioStreamInBrowser(
      'https://www.wefunkradio.com/play/radio.pls'
    );

    expect(result.ok).toBe(true);
  });

  test('when the catalog probe is aborted, the check stops without opening Audio', async () => {
    const audioCtor = vi.fn();
    vi.stubGlobal('Audio', audioCtor);
    const controller = new AbortController();
    controller.abort();

    const result = await probeRadioStreamInBrowser(
      'https://kexp-mp3-128.streamguys1.com/kexp128.mp3',
      { signal: controller.signal }
    );

    expect(result).toEqual({ ok: false, reason: 'aborted' });
    expect(audioCtor).not.toHaveBeenCalled();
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
