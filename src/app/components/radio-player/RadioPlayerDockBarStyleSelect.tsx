'use client';

import { resolveRadioBarPresetLabel } from '@molecules/i18n/idlingRadioI18n';
import { useRadioCopy } from './useRadioCopy';
import { listBarVisualizerPresetsForSurface } from '@widgets/radio-player/barVisualizerPresets';

import styles from './RadioPlayerBar.module.css';

export interface RadioPlayerDockBarStyleSelectProps {
  enabled: boolean;
  dockPresetId: string;
  onSelectNone: () => void;
  onSelectPreset: (presetId: string) => void;
}

export function RadioPlayerDockBarStyleSelect({
  enabled,
  dockPresetId,
  onSelectNone,
  onSelectPreset,
}: RadioPlayerDockBarStyleSelectProps) {
  const radioCopy = useRadioCopy();
  const { settings: radioSettings, aria } = radioCopy;
  const selectedValue = enabled ? dockPresetId : 'none';
  const dockPresets = listBarVisualizerPresetsForSurface('dock');

  return (
    <div className={styles.panelSection} data-testid="radio-settings-dock-bar-style">
      <h2 className={styles.panelSection__title}>{radioSettings.barStyle}</h2>
      <select
        className={styles.panelSelect}
        value={selectedValue}
        aria-label={aria.barVisualizerStyles}
        onChange={(event) => {
          const next = event.target.value;
          if (next === 'none') {
            onSelectNone();
            return;
          }
          onSelectPreset(next);
        }}
      >
        <option value="none">{radioSettings.none}</option>
        {dockPresets.map((preset) => (
          <option key={preset.id} value={preset.id}>
            {resolveRadioBarPresetLabel(radioCopy, preset.id, preset.label)}
          </option>
        ))}
      </select>
    </div>
  );
}