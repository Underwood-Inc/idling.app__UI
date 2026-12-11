import type { ReactNode } from 'react';

/**
 * Lean document chrome for `/radio/desktop` and installed PWA.
 * Playback, session, and visualizer mount from `SiteChromeProviders` (shared tree).
 */
export function RadioPwaShellBody({ children }: { children: ReactNode }) {
  return <main data-visualizer-layout>{children}</main>;
}
