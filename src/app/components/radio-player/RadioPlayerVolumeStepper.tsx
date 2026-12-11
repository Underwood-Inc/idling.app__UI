'use client';

import { SiteIcon } from '@molecules/lucide/SiteIcon';
import { RadioPlayerVolumeFader } from './RadioPlayerVolumeFader';
import barStyles from './RadioPlayerBar.module.css';
import { useRadioCopy } from './useRadioCopy';

export interface RadioPlayerVolumeStepperProps {
  volume: number;
  onChange: (level: number) => void;
}

export function RadioPlayerVolumeStepper({ volume, onChange }: RadioPlayerVolumeStepperProps) {
  const { aria } = useRadioCopy();
  const pct = Math.round(volume * 100);
  const isMuted = volume === 0;

  return (
    <div className={barStyles.volume} data-volume={pct}>
      <button
        type="button"
        className={`${barStyles.volume__mute} no-glass`}
        aria-label={isMuted ? aria.unmute : aria.mute}
        title={isMuted ? aria.unmute : aria.mute}
        onClick={() => {
          onChange(isMuted ? 0.85 : 0);
        }}
      >
        <SiteIcon id={isMuted ? 'ban' : 'megaphone'} sizeRem={0.9} title="" />
      </button>
      <RadioPlayerVolumeFader volume={volume} onChange={onChange} />
      <span className={barStyles.volume__pct} aria-hidden="true">
        {pct}
      </span>
    </div>
  );
}