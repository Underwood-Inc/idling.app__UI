import {
  cancelStationAvailabilityChecksForPlayback,
  clearStationAvailabilityPlaybackCancel,
  registerStationAvailabilityPlaybackCancel,
} from './stationAvailabilityPlaybackGate';

describe('stationAvailabilityPlaybackGate', () => {
  test('when playback is requested, the registered catalog cancel runs', () => {
    let cancelled = false;
    const cancel = () => {
      cancelled = true;
    };

    registerStationAvailabilityPlaybackCancel(cancel);
    cancelStationAvailabilityChecksForPlayback();
    expect(cancelled).toBe(true);

    clearStationAvailabilityPlaybackCancel(cancel);
    cancelled = false;
    cancelStationAvailabilityChecksForPlayback();
    expect(cancelled).toBe(false);
  });
});