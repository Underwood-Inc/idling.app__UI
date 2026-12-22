import { afterEach, describe, expect, test, vi } from 'vitest';
import { probeRadioStreamInBrowser } from './radioStreamProbe';

describe('probeRadioStreamInBrowser', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  test('when the catalog URL is a direct Icecast stream, availability does not open Audio or fetch the encoder', async () => {
    const AudioSpy = vi.fn();
    const fetchSpy = vi.fn();
    vi.stubGlobal('Audio', AudioSpy);
    vi.stubGlobal('fetch', fetchSpy);

    const result = await probeRadioStreamInBrowser(
      'https://kexp-mp3-128.streamguys1.com/kexp128.mp3'
    );

    expect(result).toEqual({ ok: true });
    expect(AudioSpy).not.toHaveBeenCalled();
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  test('when the catalog URL is HLS, availability does not fetch the audio playlist', async () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal('fetch', fetchSpy);

    const result = await probeRadioStreamInBrowser(
      'https://stream.example.com/live.m3u8'
    );

    expect(result).toEqual({ ok: true });
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  test('when a PLS playlist resolves to a File URL, the station is available', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response('[playlist]\nFile1=https://example.com/stream.mp3\n', { status: 200 }))
    );

    const result = await probeRadioStreamInBrowser(
      'https://www.wefunkradio.com/play/radio.pls'
    );

    expect(result).toEqual({ ok: true });
  });

  test('when playlist fetch fails with 502, the station stays available instead of being labeled unreachable', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('upstream down', { status: 502 })));

    const result = await probeRadioStreamInBrowser(
      'https://www.wefunkradio.com/play/radio.pls'
    );

    expect(result.ok).toBe(true);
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
