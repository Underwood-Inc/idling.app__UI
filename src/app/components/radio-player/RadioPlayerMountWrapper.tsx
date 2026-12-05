'use client';

import { RadioAudioEnergyBridge } from './RadioAudioEnergyBridge';
import { RadioPlaybackSync } from './RadioPlaybackSync';
import { RadioPlayerMount } from './RadioPlayerMount';

export function RadioPlayerMountWrapper() {
  return (
    <>
      <RadioPlaybackSync />
      <RadioPlayerMount autoplay={false} />
      <RadioAudioEnergyBridge />
    </>
  );
}
