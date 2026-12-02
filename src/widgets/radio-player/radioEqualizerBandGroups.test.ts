import {
  applyRadioEqualizerBandGroupGain,
  listRadioEqualizerBandFaderViews,
  listRadioEqualizerBandGroups,
  resolveRadioEqualizerBandGroupAverageGain,
} from './radioEqualizerBandGroups';
import { createDefaultRadioEqualizerBandGains } from './radioEqualizerPresets';

describe('radioEqualizerBandGroups', () => {
  test('when bands are grouped for compact view, pairs cover all twelve indices', () => {
    const groups = listRadioEqualizerBandGroups();
    expect(groups).toHaveLength(6);
    expect(groups[0]).toMatchObject({ startBandIndex: 0, endBandIndex: 1, label: '32\u201364' });
    expect(groups[5]?.endBandIndex).toBe(11);
  });

  test('when pair gains differ, compact display uses their average', () => {
    const gains = createDefaultRadioEqualizerBandGains();
    gains[0] = 2;
    gains[1] = 4;
    expect(resolveRadioEqualizerBandGroupAverageGain(gains, 0, 1)).toBe(3);
    const views = listRadioEqualizerBandFaderViews(gains, true);
    expect(views[0]?.displayGain).toBe(3);
  });

  test('when a compact fader moves, each underlying band in the group receives the same gain', () => {
    const gains = createDefaultRadioEqualizerBandGains();
    gains[0] = 2;
    gains[1] = 4;
    const next = applyRadioEqualizerBandGroupGain(gains, 0, 1, -1.5);
    expect(next[0]).toBe(-1.5);
    expect(next[1]).toBe(-1.5);
  });
});