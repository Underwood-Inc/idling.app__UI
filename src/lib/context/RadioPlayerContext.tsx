'use client';

import type {
  RadioPlayerHandle,
  RadioStationAvailabilityMap,
  RadioStationAvailabilityState,
  RadioStationCatalog,
  RadioStationDefinition,
} from '@widgets/radio-player/radioPlayer.types';
import {
  buildRadioStationProbeCatalog,
  RADIO_STATION_DEFINITIONS,
  RADIO_STATIONS,
} from '@widgets/radio-player/radioStationCatalog';
import {
  RADIO_CATALOG_PROBE_START_DELAY_MS,
} from '@widgets/radio-player/probeConcurrency';
import {
  mergeStationAvailabilityUpdate,
  rerunStationAvailabilityChecks,
  runStationAvailabilityChecks,
  syncStationAvailabilityWithCatalog,
} from '@widgets/radio-player/probeRadioStations';
import {
  clearStationAvailabilityPlaybackCancel,
  registerStationAvailabilityPlaybackCancel,
} from '@widgets/radio-player/stationAvailabilityPlaybackGate';
import { readPersistedRadioStationName } from '@widgets/radio-player/radioPlayerPersistence';
import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

export interface RadioPlayerContextValue {
  handle: RadioPlayerHandle | null;
  isAvailable: boolean;
  registerPlayer: (player: RadioPlayerHandle) => void;
  unregisterPlayer: () => void;
  stationDefinitions: RadioStationDefinition[];
  stationAvailabilityByName: RadioStationAvailabilityMap;
  retryStationAvailability: (stationNames: string[]) => void;
  retryUnreachableStations: () => void;
}

const RadioPlayerContext = createContext<RadioPlayerContextValue | null>(null);

export interface RadioPlayerProviderProps {
  children: ReactNode;
}

/** Node and DOM disagree on `setTimeout`'s return type; production `tsc` needs both. */
export type RadioAvailabilityFlushHandle = number | ReturnType<typeof setTimeout>;

function buildProbeCatalog(): RadioStationCatalog {
  const hostname = typeof window !== 'undefined' ? window.location.hostname : 'localhost';

  return buildRadioStationProbeCatalog(RADIO_STATIONS, hostname, true);
}

function buildUnreachableRetryCatalog(
  availabilityByName: RadioStationAvailabilityMap
): RadioStationCatalog {
  const catalog: RadioStationCatalog = {};

  Object.values(availabilityByName).forEach((entry) => {
    if (entry.status === 'unreachable') {
      catalog[entry.name] = entry.url;
    }
  });

  return catalog;
}

export function RadioPlayerProvider({ children }: RadioPlayerProviderProps) {
  const [handle, setHandle] = useState<RadioPlayerHandle | null>(null);
  const [stationAvailabilityByName, setStationAvailabilityByName] =
    useState<RadioStationAvailabilityMap>({});
  const availabilityByNameRef = useRef(stationAvailabilityByName);
  const handleRef = useRef(handle);
  const stopProbeRef = useRef<() => void>(() => {});
  const pendingUpdatesRef = useRef<RadioStationAvailabilityState[]>([]);
  const flushRafRef = useRef<RadioAvailabilityFlushHandle>(0);

  availabilityByNameRef.current = stationAvailabilityByName;
  handleRef.current = handle;

  const applyStationAvailabilityUpdate = useCallback((update: RadioStationAvailabilityState) => {
    pendingUpdatesRef.current.push(update);
    if (flushRafRef.current) {
      return;
    }

    const schedule =
      typeof window !== 'undefined'
        ? (cb: () => void) => window.setTimeout(cb, 100)
        : (cb: () => void) => setTimeout(cb, 100);

    flushRafRef.current = schedule(() => {
      const batch = pendingUpdatesRef.current;
      pendingUpdatesRef.current = [];
      flushRafRef.current = 0;
      const playing = handleRef.current?.getStation() ?? null;
      setStationAvailabilityByName((current) => {
        let next = current;
        batch.forEach((item) => {
          next = mergeStationAvailabilityUpdate(next, item, playing);
        });
        return next;
      });
    });
  }, []);

  useEffect(() => {
    const mergedCatalog = buildProbeCatalog();
    const { nextMap, catalogToProbe } = syncStationAvailabilityWithCatalog(
      availabilityByNameRef.current,
      mergedCatalog
    );

    const mapChanged =
      Object.keys(catalogToProbe).length > 0 ||
      Object.keys(nextMap).length !== Object.keys(availabilityByNameRef.current).length;

    if (mapChanged) {
      setStationAvailabilityByName(nextMap);
    }

    if (Object.keys(catalogToProbe).length === 0) {
      return undefined;
    }

    let deferAborted = false;
    let deferHandle: ReturnType<typeof setTimeout> | undefined;

    const cancelCatalogChecksForPlayback = () => {
      deferAborted = true;
      if (deferHandle) {
        clearTimeout(deferHandle);
        deferHandle = undefined;
      }
      stopProbeRef.current();
    };

    registerStationAvailabilityPlaybackCancel(cancelCatalogChecksForPlayback);

    deferHandle = setTimeout(() => {
      if (deferAborted) {
        return;
      }

      stopProbeRef.current = runStationAvailabilityChecks(catalogToProbe, {
        onUpdate: applyStationAvailabilityUpdate,
        skipStationName: () =>
          handleRef.current?.getStation() ?? readPersistedRadioStationName(),
      });
    }, RADIO_CATALOG_PROBE_START_DELAY_MS);

    return () => {
      cancelCatalogChecksForPlayback();
      clearStationAvailabilityPlaybackCancel(cancelCatalogChecksForPlayback);
      if (flushRafRef.current) {
        window.clearTimeout(flushRafRef.current);
      }
    };
  }, [applyStationAvailabilityUpdate]);

  const retryStationAvailability = useCallback((stationNames: string[]) => {
    const catalog: RadioStationCatalog = {};

    stationNames.forEach((stationName) => {
      const entry = availabilityByNameRef.current[stationName];
      if (entry?.status === 'unreachable') {
        catalog[stationName] = entry.url;
      }
    });

    if (Object.keys(catalog).length === 0) {
      return;
    }

    rerunStationAvailabilityChecks(catalog, {
      onUpdate: applyStationAvailabilityUpdate,
      skipStationName: () =>
        handleRef.current?.getStation() ?? readPersistedRadioStationName(),
    });
  }, [applyStationAvailabilityUpdate]);

  const retryUnreachableStations = useCallback(() => {
    const catalog = buildUnreachableRetryCatalog(availabilityByNameRef.current);

    if (Object.keys(catalog).length === 0) {
      return;
    }

    rerunStationAvailabilityChecks(catalog, {
      onUpdate: applyStationAvailabilityUpdate,
      skipStationName: () =>
        handleRef.current?.getStation() ?? readPersistedRadioStationName(),
    });
  }, [applyStationAvailabilityUpdate]);

  const registerPlayer = useCallback((player: RadioPlayerHandle) => {
    setHandle(player);
  }, []);

  const unregisterPlayer = useCallback(() => {
    setHandle(null);
  }, []);

  const value = useMemo<RadioPlayerContextValue>(
    () => ({
      handle,
      isAvailable: handle !== null,
      registerPlayer,
      unregisterPlayer,
      stationDefinitions: RADIO_STATION_DEFINITIONS,
      stationAvailabilityByName,
      retryStationAvailability,
      retryUnreachableStations,
    }),
    [
      handle,
      registerPlayer,
      unregisterPlayer,
      stationAvailabilityByName,
      retryStationAvailability,
      retryUnreachableStations,
    ]
  );

  return (
    <RadioPlayerContext.Provider value={value}>{children}</RadioPlayerContext.Provider>
  );
}

export function useRadioPlayer(): RadioPlayerContextValue {
  const context = useContext(RadioPlayerContext);

  if (!context) {
    throw new Error('useRadioPlayer must be used within RadioPlayerProvider');
  }

  return context;
}