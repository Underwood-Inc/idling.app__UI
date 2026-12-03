import { act, renderHook } from '@testing-library/react';
import { useRadioStationFavorites } from './useRadioStationFavorites';
import {
  fetchRadioStationFavoritesCloud,
  putRadioStationFavoriteCloud,
} from '@widgets/radio-player/radioFavoritesHttpClient';
import { listRadioStationFavoriteNames } from '@widgets/radio-player/radioStationFavoritesIndexedDb';

vi.mock('@widgets/radio-player/radioFavoritesHttpClient', () => ({
  fetchRadioStationFavoritesCloud: vi.fn(),
  putRadioStationFavoriteCloud: vi.fn(),
}));

vi.mock('@widgets/radio-player/radioFavoritesIndexedDbCache', () => ({
  replaceRadioStationFavoritesCache: vi.fn(async () => undefined),
}));

vi.mock('@widgets/radio-player/radioStationFavoritesIndexedDb', () => ({
  listRadioStationFavoriteNames: vi.fn(async () => []),
  setRadioStationFavorite: vi.fn(async () => ['Nightride FM']),
}));

function deferred<T>() {
  let resolve: (value: T) => void = () => undefined;
  const promise = new Promise<T>((resolver) => {
    resolve = resolver;
  });
  return { promise, resolve };
}

describe('useRadioStationFavorites', () => {
  beforeEach(() => {
    vi.mocked(fetchRadioStationFavoritesCloud).mockImplementation(() => new Promise(() => undefined));
    vi.mocked(putRadioStationFavoriteCloud).mockResolvedValue([
      { stationName: 'Nightride FM', streamUrl: 'https://example.test/live', favoritedAt: Date.now() },
    ]);
    vi.mocked(listRadioStationFavoriteNames).mockResolvedValue([]);
  });

  test('when session is still loading, star toggle is ignored instead of writing guest IndexedDB', async () => {
    const { result } = renderHook(() => useRadioStationFavorites('loading', null));

    expect(result.current.favoritesLoaded).toBe(false);

    await act(async () => {
      await result.current.toggleFavorite('Nightride FM');
    });

    expect(putRadioStationFavoriteCloud).not.toHaveBeenCalled();
    expect(result.current.isFavorite('Nightride FM')).toBe(false);
  });

  test('when the star is toggled once, the station stays favorited even if the cloud load finishes later', async () => {
    const pendingLoad = deferred<Awaited<ReturnType<typeof fetchRadioStationFavoritesCloud>>>();
    vi.mocked(fetchRadioStationFavoritesCloud).mockImplementation(() => pendingLoad.promise);

    const { result } = renderHook(() => useRadioStationFavorites('authenticated', 'user-1'));

    await act(async () => {
      await result.current.toggleFavorite('Nightride FM');
    });

    expect(putRadioStationFavoriteCloud).toHaveBeenCalledWith('Nightride FM', true);
    expect(result.current.isFavorite('Nightride FM')).toBe(true);

    await act(async () => {
      pendingLoad.resolve([]);
      await pendingLoad.promise;
    });

    expect(result.current.isFavorite('Nightride FM')).toBe(true);
    expect(putRadioStationFavoriteCloud).toHaveBeenCalledTimes(1);
  });
});