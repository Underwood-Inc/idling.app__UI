import { RADIO_EQUALIZER_BAND_COUNT, RADIO_EQUALIZER_BAND_LABELS } from './radioEqualizerPresets';

export const RADIO_EQUALIZER_COMPACT_BANDS_VIEWPORT_MAX_PX = 420;

export const RADIO_EQUALIZER_COMPACT_BAND_GROUP_SIZE = 2;

export interface RadioEqualizerBandGroup {
  startBandIndex: number;
  endBandIndex: number;
  label: string;
}

export interface RadioEqualizerBandFaderViewModel {
  key: string;
  label: string;
  labelLines?: readonly string[];
  displayGain: number;
  startBandIndex: number;
  endBandIndex: number;
}

export function listRadioEqualizerBandGroups(
  groupSize: number = RADIO_EQUALIZER_COMPACT_BAND_GROUP_SIZE
): RadioEqualizerBandGroup[] {
  const groups: RadioEqualizerBandGroup[] = [];
  for (let start = 0; start < RADIO_EQUALIZER_BAND_COUNT; start += groupSize) {
    const end = Math.min(RADIO_EQUALIZER_BAND_COUNT - 1, start + groupSize - 1);
    const startLabel = RADIO_EQUALIZER_BAND_LABELS[start] ?? '';
    const endLabel = RADIO_EQUALIZER_BAND_LABELS[end] ?? '';
    const label = start === end ? startLabel : `${startLabel}\u2013${endLabel}`;
    groups.push({ startBandIndex: start, endBandIndex: end, label });
  }
  return groups;
}

export function resolveRadioEqualizerBandGroupAverageGain(
  bandGains: readonly number[],
  startBandIndex: number,
  endBandIndex: number
): number {
  let sum = 0;
  let count = 0;
  for (let index = startBandIndex; index <= endBandIndex; index += 1) {
    sum += bandGains[index] ?? 0;
    count += 1;
  }
  return count > 0 ? sum / count : 0;
}

export function applyRadioEqualizerBandGroupGain(
  bandGains: readonly number[],
  startBandIndex: number,
  endBandIndex: number,
  nextGain: number
): number[] {
  const next = [...bandGains];
  for (let index = startBandIndex; index <= endBandIndex; index += 1) {
    next[index] = nextGain;
  }
  return next;
}

export function listRadioEqualizerBandFaderViews(
  bandGains: readonly number[],
  compact: boolean
): RadioEqualizerBandFaderViewModel[] {
  if (!compact) {
    return Array.from({ length: RADIO_EQUALIZER_BAND_COUNT }, (_, bandIndex) => ({
      key: RADIO_EQUALIZER_BAND_LABELS[bandIndex] ?? `band-${bandIndex}`,
      label: RADIO_EQUALIZER_BAND_LABELS[bandIndex] ?? '',
      displayGain: bandGains[bandIndex] ?? 0,
      startBandIndex: bandIndex,
      endBandIndex: bandIndex,
    }));
  }

  return listRadioEqualizerBandGroups().map((group) => {
    const startLabel = RADIO_EQUALIZER_BAND_LABELS[group.startBandIndex] ?? '';
    const endLabel = RADIO_EQUALIZER_BAND_LABELS[group.endBandIndex] ?? '';
    const labelLines =
      group.startBandIndex === group.endBandIndex
        ? undefined
        : ([startLabel, endLabel] as const);

    return {
      key: `group-${group.startBandIndex}-${group.endBandIndex}`,
      label: group.label,
      labelLines,
      displayGain: resolveRadioEqualizerBandGroupAverageGain(
        bandGains,
        group.startBandIndex,
        group.endBandIndex
      ),
      startBandIndex: group.startBandIndex,
      endBandIndex: group.endBandIndex,
    };
  });
}