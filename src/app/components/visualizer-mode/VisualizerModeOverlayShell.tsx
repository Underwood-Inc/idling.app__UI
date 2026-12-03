'use client';

import type { ReactNode } from 'react';
import { useRadioCopy } from '../radio-player/useRadioCopy';
import styles from './VisualizerMode.module.css';

export interface VisualizerModeOverlayShellProps {
  children: ReactNode;
}

/**
 * Fixed viewport layer above page content and below the radio dock.
 * Visualizers paint here so document flow and Auto ads overlays cannot reflow them.
 * Exit is via the dock visualizer control only — no in-overlay chrome.
 */
export function VisualizerModeOverlayShell({ children }: VisualizerModeOverlayShellProps) {
  const { aria } = useRadioCopy();

  return (
    <div
      className={styles.visualizerOverlayRoot}
      role="region"
      aria-label={aria.exitFullscreenVisualizer}
    >
      <div className={styles.visualizerOverlayRoot__stage} aria-hidden="true">
        {children}
      </div>
    </div>
  );
}