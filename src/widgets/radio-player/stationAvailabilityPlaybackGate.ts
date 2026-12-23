/** Stops the active catalog availability pass so playback can use the network first. */

let cancelActiveChecks: (() => void) | null = null;

export function registerStationAvailabilityPlaybackCancel(cancel: () => void): void {
  cancelActiveChecks = cancel;
}

export function clearStationAvailabilityPlaybackCancel(cancel: () => void): void {
  if (cancelActiveChecks === cancel) {
    cancelActiveChecks = null;
  }
}

export function cancelStationAvailabilityChecksForPlayback(): void {
  cancelActiveChecks?.();
}