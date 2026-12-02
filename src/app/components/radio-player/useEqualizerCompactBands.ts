'use client';

import { RADIO_EQUALIZER_COMPACT_BANDS_VIEWPORT_MAX_PX } from '@widgets/radio-player/radioEqualizerBandGroups';
import { useEffect, useState } from 'react';

export function useEqualizerCompactBands(): boolean {
  const [compact, setCompact] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia(
      `(max-width: ${RADIO_EQUALIZER_COMPACT_BANDS_VIEWPORT_MAX_PX - 0.02}px)`
    );
    const sync = () => {
      setCompact(mediaQuery.matches);
    };
    sync();
    mediaQuery.addEventListener('change', sync);
    return () => {
      mediaQuery.removeEventListener('change', sync);
    };
  }, []);

  return compact;
}