'use client';

import { useVisualizerMode } from '@lib/context/VisualizerModeContext';
import { isRadioShellClient } from '@lib/radio-pwa/isRadioShellClient';
import { useLayoutEffect } from 'react';

/** Installed PWA: always open in visualizer mode; F11 stays on the dock Fullscreen button. */
export function RadioPwaStandaloneVisualizerBootstrap() {
  const { isActive, spectrumEnabled, setSpectrumEnabled, enterVisualizerMode } = useVisualizerMode();

  useLayoutEffect(() => {
    if (!isRadioShellClient()) {
      return;
    }

    if (!spectrumEnabled) {
      setSpectrumEnabled(true);
    }

    if (!isActive) {
      void enterVisualizerMode();
    }
  }, [enterVisualizerMode, isActive, setSpectrumEnabled, spectrumEnabled]);

  return null;
}
