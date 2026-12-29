export type RadioPlaybackStationSignalKind = 'intent' | 'proved' | 'released';

export interface RadioPlaybackStationSignal {
  stationName: string;
  kind: RadioPlaybackStationSignalKind;
}

export type RadioPlaybackIntentListener = (signal: RadioPlaybackStationSignal) => void;

let playbackIntentListener: RadioPlaybackIntentListener | null = null;

export function setRadioPlaybackIntentListener(listener: RadioPlaybackIntentListener | null): void {
  playbackIntentListener = listener;
}

export function signalRadioPlaybackStationIntent(stationName: string): void {
  playbackIntentListener?.({ stationName, kind: 'intent' });
}

export function signalRadioPlaybackStationProved(stationName: string): void {
  playbackIntentListener?.({ stationName, kind: 'proved' });
}

/** User playback attempt ended without proof — resume background catalog probes. */
export function signalRadioPlaybackStationReleased(stationName: string): void {
  playbackIntentListener?.({ stationName, kind: 'released' });
}

/** User chose playback — drop queued catalog probes for this station. */
export function signalRadioPlaybackIntent(stationName: string): void {
  signalRadioPlaybackStationIntent(stationName);
}