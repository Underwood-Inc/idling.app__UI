'use client';

import styles from './RadioPlayerSettingSwitch.module.css';

export interface RadioPlayerSettingSwitchProps {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  ariaLabel?: string;
  testId?: string;
}

export function RadioPlayerSettingSwitch({
  label,
  checked,
  onChange,
  ariaLabel,
  testId,
}: RadioPlayerSettingSwitchProps) {
  return (
    <label className={styles.settingSwitch}>
      <span className={styles.settingSwitch__label}>{label}</span>
      <input
        type="checkbox"
        className={styles.settingSwitch__input}
        checked={checked}
        aria-label={ariaLabel ?? label}
        data-testid={testId}
        onChange={(event) => {
          onChange(event.target.checked);
        }}
      />
      <span className={styles.settingSwitch__track} aria-hidden="true">
        <span className={styles.settingSwitch__thumb} />
      </span>
    </label>
  );
}