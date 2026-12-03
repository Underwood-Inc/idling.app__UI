import {
  listRadioStationFavoriteNames,
  setRadioStationFavorite,
} from '@widgets/radio-player/radioStationFavoritesIndexedDb';
import { createRadioStationFavoriteNameSet } from '@widgets/radio-player/radioStationFavorites';
import { replaceRadioStationFavoritesCache } from '@widgets/radio-player/radioFavoritesIndexedDbCache';
import {
  fetchRadioStationFavoritesCloud,
  putRadioStationFavoriteCloud,
} from '@widgets/radio-player/radioFavoritesHttpClient';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

export interface UseRadioStationFavoritesResult {
  favoriteStationNames: string[];
  favoriteStationNameSet: Set<string>;
  favoritesLoaded: boolean;
  isFavorite: (stationName: string) => boolean;
  toggleFavorite: (stationName: string) => Promise<void>;
}

export function useRadioStationFavorites(
  sessionStatus: string,
  userId: string | null
): UseRadioStationFavoritesResult {
  const [favoriteStationNames, setFavoriteStationNames] = useState<string[]>([]);
  const [favoritesLoaded, setFavoritesLoaded] = useState(false);
  const favoriteStationNamesRef = useRef<string[]>([]);
  const epochRef = useRef(0);

  const commitFavorites = useCallback((epoch: number, names: string[]) => {
    if (epoch !== epochRef.current) {
      return;
    }
    favoriteStationNamesRef.current = names;
    setFavoriteStationNames(names);
  }, []);

  useEffect(() => {
    if (sessionStatus === 'loading') {
      setFavoritesLoaded(false);
      return undefined;
    }

    const epoch = ++epochRef.current;
    let cancelled = false;
    setFavoritesLoaded(false);

    const finishGuestLoad = async () => {
      const names = await listRadioStationFavoriteNames();
      if (cancelled || epoch !== epochRef.current) {
        return;
      }
      commitFavorites(epoch, names);
      setFavoritesLoaded(true);
    };

    if (userId) {
      void (async () => {
        try {
          const stations = await fetchRadioStationFavoritesCloud();
          if (cancelled || epoch !== epochRef.current) {
            return;
          }
          const names = stations.map((station) => station.stationName);
          commitFavorites(epoch, names);
          setFavoritesLoaded(true);
          void replaceRadioStationFavoritesCache(stations);
        } catch {
          await finishGuestLoad();
        }
      })();
    } else {
      void finishGuestLoad();
    }

    return () => {
      cancelled = true;
    };
  }, [commitFavorites, sessionStatus, userId]);

  const favoriteStationNameSet = useMemo(
    () => createRadioStationFavoriteNameSet(favoriteStationNames),
    [favoriteStationNames]
  );

  const isFavorite = useCallback(
    (stationName: string) => favoriteStationNameSet.has(stationName),
    [favoriteStationNameSet]
  );

  const toggleFavorite = useCallback(
    async (stationName: string) => {
      if (sessionStatus === 'loading') {
        return;
      }

      const epoch = ++epochRef.current;
      const nextIsFavorite = !favoriteStationNamesRef.current.includes(stationName);
      const nextNames = nextIsFavorite
        ? [stationName, ...favoriteStationNamesRef.current.filter((name) => name !== stationName)]
        : favoriteStationNamesRef.current.filter((name) => name !== stationName);

      favoriteStationNamesRef.current = nextNames;
      setFavoriteStationNames(nextNames);

      try {
        if (userId) {
          const stations = await putRadioStationFavoriteCloud(stationName, nextIsFavorite);
          if (epoch !== epochRef.current) {
            return;
          }
          const names = stations.map((station) => station.stationName);
          commitFavorites(epoch, names);
          void replaceRadioStationFavoritesCache(stations);
        } else {
          const names = await setRadioStationFavorite(stationName, nextIsFavorite);
          if (epoch !== epochRef.current) {
            return;
          }
          commitFavorites(epoch, names);
        }
      } catch {
        try {
          const names = await listRadioStationFavoriteNames();
          commitFavorites(epoch, names);
        } catch {
          /* keep optimistic list */
        }
      }
    },
    [commitFavorites, sessionStatus, userId]
  );

  return {
    favoriteStationNames,
    favoriteStationNameSet,
    favoritesLoaded,
    isFavorite,
    toggleFavorite,
  };
}