import { afterEach, describe, expect, test, vi } from 'vitest';
import { probeRadioStreamInBrowser } from './radioStreamProbe';

interface ProbeAudioInstance {
  crossOrigin: string;
  preload: string;
  src: string;
  loadedSrc: string;
}

function stubProbeAudio(fire: 'canplay' | 'error' | 'hang'): ProbeAudioInstance[] {
  const instances: ProbeAudioInstance[] = [];

  class FakeAudio {
    crossOrigin = '';
    preload = '';
    src = '';
    loadedSrc = '';
    private readonly listeners: Record<string, Array<() => void>> = {};

    addEventListener(type: string, cb: () => void) {
      this.listeners[type] = this.listeners[type] ?? [];
      this.listeners[type].push(cb);
    }

    removeEventListener() {
      return undefined;
    }

    load() {
      if (this.src) {
        this.loadedSrc = this.src;
      }
      if (fire === 'hang') {
        return;
      }
      queueMicrotask(() => {
        const type = fire === 'canplay' ? 'canplay' : 'error';
        this.listeners[type]?.forEach((cb) => cb());
      });
    }
  }

  vi.stubGlobal(
    'Audio',
    class extends FakeAudio {
      constructor() {
        super();
        instances.push(this);
      }
    }
  );

  return instances;
}

describe('probeRadioStreamInBrowser', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  test('when probing a direct Icecast URL, Audio uses CORS anonymous and does not fetch the encoder via HTTP', async () => {
    const instances = stubProbeAudio('canplay');
    const fetchSpy = vi.fn();
    vi.stubGlobal('fetch', fetchSpy);

    const result = await probeRadioStreamInBrowser(
      'https://kexp-mp3-128.streamguys1.com/kexp128.mp3'
    );

    expect(result).toEqual({ ok: true });
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(instances).toHaveLength(1);
    expect(instances[0]?.crossOrigin).toBe('anonymous');
    expect(instances[0]?.preload).toBe('auto');
    expect(instances[0]?.loadedSrc).toBe('https://kexp-mp3-128.streamguys1.com/kexp128.mp3');
  });

  test('when a live stream never fires canplay before the timer, the station stays available', async () => {
    stubProbeAudio('hang');

    const result = await probeRadioStreamInBrowser(
      'https://kexp-mp3-128.streamguys1.com/kexp128.mp3',
      { timeoutMs: 20 }
    );

    expect(result).toEqual({ ok: true });
  });

  test('when a direct stream errors, the station is unreachable', async () => {
    stubProbeAudio('error');

    const result = await probeRadioStreamInBrowser(
      'https://kexp-mp3-128.streamguys1.com/kexp128.mp3'
    );

    expect(result.ok).toBe(false);
    expect(result.reason).toBe('Stream failed to load');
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

  test('when a PLS playlist resolves, the File URL is probed with Audio', async () => {
    const instances = stubProbeAudio('canplay');
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response('[playlist]\nFile1=https://example.com/stream.mp3\n', { status: 200 }))
    );

    const result = await probeRadioStreamInBrowser(
      'https://www.wefunkradio.com/play/radio.pls'
    );

    expect(result).toEqual({ ok: true });
    expect(instances[0]?.loadedSrc).toBe('https://example.com/stream.mp3');
    expect(instances[0]?.crossOrigin).toBe('anonymous');
  });

  test('when playlist fetch fails with 502, the station stays available instead of being labeled unreachable', async () => {
    stubProbeAudio('error');
    vi.stubGlobal('fetch', vi.fn(async () => new Response('upstream down', { status: 502 })));

    const result = await probeRadioStreamInBrowser(
      'https://www.wefunkradio.com/play/radio.pls'
    );

    expect(result.ok).toBe(true);
  });

  test('when the catalog probe is aborted, Audio is not opened', async () => {
    const instances = stubProbeAudio('canplay');
    const controller = new AbortController();
    controller.abort();

    const result = await probeRadioStreamInBrowser(
      'https://kexp-mp3-128.streamguys1.com/kexp128.mp3',
      { signal: controller.signal }
    );

    expect(result).toEqual({ ok: false, reason: 'aborted' });
    expect(instances).toHaveLength(0);
  });

  test('when playlist text has no stream entry, the station is unreachable', async () => {
    stubProbeAudio('canplay');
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
