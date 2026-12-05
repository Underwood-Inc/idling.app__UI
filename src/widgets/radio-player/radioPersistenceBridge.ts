import type { RadioNowPlayingInfo } from './radioPlayer.types';

export interface RadioPersistenceBridge {
  resolveInitialStation: (localSavedStation: string | null) => string | null;
  resolveInitialVolume: (localVolume: number) => number;
  resolveInitialNowPlaying: () => RadioNowPlayingInfo | null;
  shouldPersistVolumeLocally: () => boolean;
  onStationChanged: (stationName: string) => void;
  onNowPlayingChanged: (nowPlaying: RadioNowPlayingInfo) => void;
  onVolumeChanged: (level: number) => void;
}

const noopBridge: RadioPersistenceBridge = {
  resolveInitialStation: (local) => local,
  resolveInitialVolume: (local) => local,
  resolveInitialNowPlaying: () => null,
  shouldPersistVolumeLocally: () => true,
  onStationChanged: () => {},
  onNowPlayingChanged: () => {},
  onVolumeChanged: () => {},
};

let activeBridge: RadioPersistenceBridge = noopBridge;

export function setRadioPersistenceBridge(bridge: RadioPersistenceBridge | null): void {
  activeBridge = bridge ?? noopBridge;
}

export function getRadioPersistenceBridge(): RadioPersistenceBridge {
  return activeBridge;
}