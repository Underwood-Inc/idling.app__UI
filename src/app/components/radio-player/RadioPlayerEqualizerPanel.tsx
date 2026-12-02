'use client';

import {
  buildRadioEqualizerCustomPresetNameDrafts,
  buildRadioEqualizerDeleteConfirmMessage,
  buildRadioEqualizerMatchMessage,
  formatRadioEqualizerCustomSlotDefault,
  resolveRadioEqualizerPresetLabel,
  type RadioEqualizerMatchMessage,
} from '@molecules/i18n/idlingRadioI18n';
import type { RadioPlayerHandle } from '@widgets/radio-player/radioPlayer.types';
import type {
  RadioEqualizerBandGainsMatch,
  RadioEqualizerCustomSlot,
  RadioEqualizerPresetId,
} from '@widgets/radio-player/radioEqualizer.types';
import {
  applyRadioEqualizerBandGroupGain,
  listRadioEqualizerBandFaderViews,
} from '@widgets/radio-player/radioEqualizerBandGroups';
import { RADIO_EQUALIZER_PRESET_DEFINITIONS } from '@widgets/radio-player/radioEqualizerPresets';
import {
  isRadioEqualizerCustomPresetSaved,
  normalizeRadioEqualizerCustomPresetLabel,
  RADIO_EQUALIZER_CUSTOM_PRESET_LABEL_MAX_LENGTH,
  RADIO_EQUALIZER_CUSTOM_SLOTS,
} from '@widgets/radio-player/radioEqualizerCustomPresets';
import { resolveRadioEqualizerLastSelectionLabel } from '@widgets/radio-player/radioEqualizerLastSelection';
import { resolveRadioEqualizerBandGainsMatch } from '@widgets/radio-player/radioEqualizerMatch';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { RadioEqualizerBandFader } from './RadioEqualizerBandFader';
import styles from './RadioPlayerEqualizerPanel.module.css';
import { useEqualizerCompactBands } from './useEqualizerCompactBands';
import { useRadioCopy } from './useRadioCopy';

export interface RadioPlayerEqualizerPanelProps {
  handle: RadioPlayerHandle;
  className?: string;
}

export type { RadioEqualizerMatchMessage } from '@molecules/i18n/idlingRadioI18n';
export {
  buildRadioEqualizerCustomPresetNameDrafts,
  buildRadioEqualizerDeleteConfirmMessage,
  buildRadioEqualizerMatchMessage,
} from '@molecules/i18n/idlingRadioI18n';

function formatRadioEqTemplate(template: string, values: Record<string, string | number>): string {
  return Object.entries(values).reduce(
    (text, [key, value]) => text.replace(`{${key}}`, String(value)),
    template
  );
}

function resolveEqPresetMatchAccentClass(
  match: RadioEqualizerBandGainsMatch | null,
  stylesModule: typeof styles,
  target: { presetId?: RadioEqualizerPresetId; customSlot?: RadioEqualizerCustomSlot }
): string | undefined {
  if (!match) {
    return undefined;
  }

  const matchesBuiltin =
    target.presetId !== undefined &&
    match.presetId === target.presetId &&
    match.customSlot === null;
  const matchesCustom =
    target.customSlot !== undefined && match.customSlot === target.customSlot;

  if (!matchesBuiltin && !matchesCustom) {
    return undefined;
  }

  return match.kind === 'exact' ? stylesModule.presetMatchExact : stylesModule.presetMatchNear;
}

export function RadioPlayerEqualizerPanel({ handle, className }: RadioPlayerEqualizerPanelProps) {
  const radioCopy = useRadioCopy();
  const radioCopyRef = useRef(radioCopy);
  radioCopyRef.current = radioCopy;
  const { aria, equalizer } = radioCopy;
  const [presetId, setPresetId] = useState<RadioEqualizerPresetId | null>(
    () => handle.getEqualizerSettings().presetId
  );
  const [customPresetSlot, setCustomPresetSlot] = useState<RadioEqualizerCustomSlot | null>(
    () => handle.getEqualizerSettings().customPresetSlot
  );
  const [customPresets, setCustomPresets] = useState(() => handle.getEqualizerSettings().customPresets);
  const [bandGains, setBandGains] = useState<number[]>(() => [
    ...handle.getEqualizerSettings().bandGains,
  ]);
  const [lastSelection, setLastSelection] = useState(() => handle.getEqualizerSettings().lastSelection);
  const [customPresetNameDrafts, setCustomPresetNameDrafts] = useState(() =>
    buildRadioEqualizerCustomPresetNameDrafts(radioCopy, handle.getEqualizerSettings().customPresets)
  );
  const [pendingDeleteSlot, setPendingDeleteSlot] = useState<RadioEqualizerCustomSlot | null>(null);
  const [displayedMatch, setDisplayedMatch] = useState<RadioEqualizerBandGainsMatch | null>(null);
  const [displayedMatchMessage, setDisplayedMatchMessage] = useState<RadioEqualizerMatchMessage | null>(null);
  const [bandsInteracting, setBandsInteracting] = useState(false);
  const bandInteractionDepthRef = useRef(0);
  const compactBands = useEqualizerCompactBands();

  const bandFaderViews = useMemo(
    () => listRadioEqualizerBandFaderViews(bandGains, compactBands),
    [bandGains, compactBands]
  );

  const syncFromHandle = useCallback(() => {
    const settings = handle.getEqualizerSettings();
    setPresetId(settings.presetId);
    setCustomPresetSlot(settings.customPresetSlot);
    setCustomPresets(settings.customPresets);
    setBandGains([...settings.bandGains]);
    setLastSelection({ ...settings.lastSelection });
    setCustomPresetNameDrafts(
      buildRadioEqualizerCustomPresetNameDrafts(radioCopyRef.current, settings.customPresets)
    );
  }, [handle]);

  useEffect(() => {
    syncFromHandle();
  }, [syncFromHandle]);

  useEffect(() => {
    const settings = handle.getEqualizerSettings();
    setCustomPresetNameDrafts(
      buildRadioEqualizerCustomPresetNameDrafts(radioCopy, settings.customPresets)
    );
  }, [handle, radioCopy]);

  const customPresetLabels = useMemo(
    () => new Map(customPresets.map((preset) => [preset.slot, preset.label] as const)),
    [customPresets]
  );

  const resetLabel = useMemo(
    () => resolveRadioEqualizerLastSelectionLabel(lastSelection, customPresetLabels),
    [customPresetLabels, lastSelection]
  );

  const liveMatch = useMemo(
    () =>
      resolveRadioEqualizerBandGainsMatch({
        bandGains,
        customPresets,
        activePresetId: presetId,
        activeCustomSlot: customPresetSlot,
      }),
    [bandGains, customPresetSlot, customPresets, presetId]
  );

  const liveMatchMessage = useMemo(
    () => (liveMatch ? buildRadioEqualizerMatchMessage(radioCopy, liveMatch) : null),
    [liveMatch, radioCopy]
  );

  useEffect(() => {
    if (!bandsInteracting) {
      setDisplayedMatch(liveMatch);
      setDisplayedMatchMessage(liveMatchMessage);
    }
  }, [bandsInteracting, liveMatch, liveMatchMessage]);

  const notifyBandInteraction = useCallback((active: boolean) => {
    bandInteractionDepthRef.current = Math.max(
      0,
      bandInteractionDepthRef.current + (active ? 1 : -1)
    );
    const interacting = bandInteractionDepthRef.current > 0;
    setBandsInteracting((current) => (current === interacting ? current : interacting));
  }, []);

  const handleBandFaderChange = (
    startBandIndex: number,
    endBandIndex: number,
    nextValue: number
  ) => {
    const nextGains =
      startBandIndex === endBandIndex
        ? (() => {
            const updated = [...bandGains];
            updated[startBandIndex] = nextValue;
            return updated;
          })()
        : applyRadioEqualizerBandGroupGain(bandGains, startBandIndex, endBandIndex, nextValue);
    handle.setEqualizerBandGains(nextGains);
    setBandGains(nextGains);
    setPresetId(null);
    setCustomPresetSlot(null);
  };

  const handlePresetSelect = (nextPresetId: RadioEqualizerPresetId) => {
    handle.applyEqualizerPreset(nextPresetId);
    syncFromHandle();
  };

  const handleReset = () => {
    handle.resetEqualizerToLastSelection();
    syncFromHandle();
  };

  return (
    <section
      className={className ? `${styles.section} ${className}` : styles.section}
      aria-label={aria.equalizer}
      data-testid="radio-equalizer-panel"
    >
      <div className={styles.header}>
        <h3 className={styles.title}>{equalizer.title}</h3>
        <button
          type="button"
          className={`${styles.resetBtn} no-glass`}
          title={`${equalizer.resetAriaPrefix} ${resetLabel}`}
          aria-label={`${equalizer.resetAriaPrefix} ${resetLabel}`}
          onClick={handleReset}
        >
          {equalizer.reset}
        </button>
      </div>

      <div className={styles.eqWorkspace}>
        <div className={styles.eqMainRow}>
          <div
          className={styles.bands}
          data-band-density={compactBands ? 'compact' : 'full'}
          role="group"
          aria-label={aria.equalizerBands}
        >
          {bandFaderViews.map((view) => (
            <RadioEqualizerBandFader
              key={view.key}
              bandIndex={view.startBandIndex}
              label={view.label}
              labelLines={view.labelLines}
              gain={view.displayGain}
              onChange={(_bandIndex, nextValue) => {
                handleBandFaderChange(view.startBandIndex, view.endBandIndex, nextValue);
              }}
              onInteractionChange={notifyBandInteraction}
            />
          ))}
          </div>

          <div className={styles.presetColumn}>
          {displayedMatchMessage ? (
            <p
              className={
                displayedMatchMessage.kind === 'exact' ? styles.matchExact : styles.matchNear
              }
              role={displayedMatchMessage.kind === 'exact' ? 'alert' : 'status'}
              data-testid="radio-equalizer-match-notice"
              aria-live={bandsInteracting ? 'off' : 'polite'}
            >
              {displayedMatchMessage.text}
            </p>
          ) : null}

          <div className={styles.presets} role="group" aria-label={aria.equalizerPresets}>
        {RADIO_EQUALIZER_PRESET_DEFINITIONS.map((preset) => {
          const matchAccentClass = resolveEqPresetMatchAccentClass(displayedMatch, styles, {
            presetId: preset.id,
          });

          return (
          <button
            key={preset.id}
            type="button"
            className={[styles.presetBtn, matchAccentClass, 'no-glass'].filter(Boolean).join(' ')}
            aria-pressed={presetId === preset.id && customPresetSlot === null}
            data-eq-match={matchAccentClass ? displayedMatch?.kind : undefined}
            onClick={() => {
              handlePresetSelect(preset.id);
            }}
          >
            {resolveRadioEqualizerPresetLabel(radioCopy, preset.id, preset.label)}
          </button>
          );
        })}
          </div>
          </div>
        </div>
      </div>

      <div className={styles.customPresets} role="group" aria-label={aria.customEqualizerPresets}>
        {RADIO_EQUALIZER_CUSTOM_SLOTS.map((slot) => {
          const preset = customPresets.find((entry) => entry.slot === slot);
          const isSaved = preset ? isRadioEqualizerCustomPresetSaved(preset) : false;
          const isActive = customPresetSlot === slot;
          const draftLabel = customPresetNameDrafts[slot] ?? formatRadioEqualizerCustomSlotDefault(radioCopy, slot);
          const resolvedLabel = normalizeRadioEqualizerCustomPresetLabel(draftLabel, slot);
          const isDeletePending = pendingDeleteSlot === slot;
          const customMatchAccentClass = resolveEqPresetMatchAccentClass(displayedMatch, styles, {
            customSlot: slot,
          });

          return (
            <div key={slot} className={styles.customPresetSlot}>
              <button
                type="button"
                className={[styles.customPresetLoad, customMatchAccentClass, 'no-glass']
                  .filter(Boolean)
                  .join(' ')}
                aria-pressed={isActive}
                disabled={!isSaved}
                data-eq-match={customMatchAccentClass ? displayedMatch?.kind : undefined}
                aria-label={
                  isSaved
                    ? formatRadioEqTemplate(equalizer.loadPresetAria, { label: resolvedLabel })
                    : formatRadioEqTemplate(equalizer.emptySlotAria, { slot })
                }
                title={
                  isSaved
                    ? formatRadioEqTemplate(equalizer.loadPresetAria, { label: resolvedLabel })
                    : formatRadioEqTemplate(equalizer.slotEmptyTitle, { slot })
                }
                onClick={() => {
                  handle.applyEqualizerCustomPreset(slot);
                  syncFromHandle();
                }}
              >
                {equalizer.load}
              </button>
              <input
                type="text"
                className={styles.customPresetName}
                value={draftLabel}
                maxLength={RADIO_EQUALIZER_CUSTOM_PRESET_LABEL_MAX_LENGTH}
                placeholder={formatRadioEqualizerCustomSlotDefault(radioCopy, slot)}
                aria-label={formatRadioEqTemplate(equalizer.nameSlotAria, { slot })}
                onChange={(event) => {
                  const nextValue = event.target.value;
                  setCustomPresetNameDrafts((current) => ({
                    ...current,
                    [slot]: nextValue,
                  }));
                }}
                onBlur={() => {
                  if (!isSaved) {
                    return;
                  }

                  const normalizedLabel = normalizeRadioEqualizerCustomPresetLabel(draftLabel, slot);
                  if (normalizedLabel === preset?.label) {
                    return;
                  }

                  handle.renameEqualizerCustomPreset(slot, normalizedLabel);
                  syncFromHandle();
                }}
              />
              <button
                type="button"
                className={`${styles.customPresetSave} no-glass`}
                aria-label={formatRadioEqTemplate(equalizer.saveToAria, { label: resolvedLabel })}
                title={formatRadioEqTemplate(equalizer.saveToAria, { label: resolvedLabel })}
                onClick={() => {
                  setPendingDeleteSlot(null);
                  handle.saveEqualizerCustomPreset(slot, draftLabel);
                  syncFromHandle();
                }}
              >
                {equalizer.save}
              </button>
              {isDeletePending ? (
                <div
                  className={styles.customPresetDeleteConfirm}
                  role="group"
                  aria-label={buildRadioEqualizerDeleteConfirmMessage(radioCopy, resolvedLabel)}
                >
                  <button
                    type="button"
                    className={`${styles.customPresetDeleteConfirmBtn} no-glass`}
                    aria-label={formatRadioEqTemplate(equalizer.confirmDeleteAria, {
                      label: resolvedLabel,
                    })}
                    title={formatRadioEqTemplate(equalizer.confirmDeleteAria, { label: resolvedLabel })}
                    onClick={() => {
                      handle.deleteEqualizerCustomPreset(slot);
                      setPendingDeleteSlot(null);
                      syncFromHandle();
                    }}
                  >
                    {equalizer.confirm}
                  </button>
                  <button
                    type="button"
                    className={`${styles.customPresetDeleteCancel} no-glass`}
                    aria-label={formatRadioEqTemplate(equalizer.cancelDeleteAria, { label: resolvedLabel })}
                    title={equalizer.cancel}
                    onClick={() => {
                      setPendingDeleteSlot(null);
                    }}
                  >
                    {equalizer.cancel}
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  className={`${styles.customPresetDelete} no-glass`}
                  aria-label={formatRadioEqTemplate(equalizer.deletePresetAria, { label: resolvedLabel })}
                  title={formatRadioEqTemplate(equalizer.deletePresetAria, { label: resolvedLabel })}
                  disabled={!isSaved}
                  onClick={() => {
                    setPendingDeleteSlot(slot);
                  }}
                >
                  {equalizer.delete}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}