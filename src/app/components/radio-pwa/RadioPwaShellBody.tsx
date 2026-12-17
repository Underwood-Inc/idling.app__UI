import type { ReactNode } from 'react';
import { OverlayRendererWrapper } from '../ui/ClientWrappers';

/**
 * Lean document chrome for `/radio/desktop` and installed PWA.
 * Playback, session, and visualizer mount from `SiteChromeProviders` (shared tree).
 * Overlays (sign-in modal, etc.) render here — marketing chrome mounts them in `SiteChromeShell`.
 */
export function RadioPwaShellBody({ children }: { children: ReactNode }) {
  return (
    <>
      <main data-visualizer-layout>{children}</main>
      <section data-site-chrome aria-label="Overlays">
        <OverlayRendererWrapper />
      </section>
    </>
  );
}
