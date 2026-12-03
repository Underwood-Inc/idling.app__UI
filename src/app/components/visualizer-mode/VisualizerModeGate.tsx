'use client';

import { useVisualizerMode } from '@lib/context/VisualizerModeContext';
import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

const VisualizerModeOverlay = dynamic(
  () => import('./VisualizerModeOverlay').then((module) => module.VisualizerModeOverlay),
  { ssr: false }
);

/** View gate — lazy-loads fullscreen visualizer bundles only when mode is active. */
export function VisualizerModeGate() {
  const { isActive } = useVisualizerMode();
  const [portalTarget, setPortalTarget] = useState<HTMLElement | null>(null);

  useEffect(() => {
    setPortalTarget(document.body);
  }, []);

  if (!isActive || !portalTarget) {
    return null;
  }

  return createPortal(<VisualizerModeOverlay />, portalTarget);
}
