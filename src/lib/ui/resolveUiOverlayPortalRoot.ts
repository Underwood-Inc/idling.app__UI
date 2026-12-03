export function isUiOverlayPortalVisible(element: HTMLElement): boolean {
  const style = window.getComputedStyle(element);
  return style.display !== 'none' && style.visibility !== 'hidden';
}

/**
 * Portal target for app overlays (modals, radio menus). Visualizer mode hides
 * #overlay-portal; fall back to document.body so PWA radio keeps working.
 */
export function resolveUiOverlayPortalRoot(): HTMLElement | null {
  if (typeof document === 'undefined') {
    return null;
  }

  const portal = document.getElementById('overlay-portal');
  if (portal instanceof HTMLElement && isUiOverlayPortalVisible(portal)) {
    return portal;
  }

  return document.body;
}

export interface SubscribeUiOverlayPortalRootOptions {
  onRootChange: (root: HTMLElement) => void;
}

/**
 * Re-resolve when visualizer mode toggles (hides #overlay-portal) or on viewport chrome changes.
 */
export function subscribeUiOverlayPortalRoot({
  onRootChange,
}: SubscribeUiOverlayPortalRootOptions): () => void {
  const notify = () => {
    const root = resolveUiOverlayPortalRoot();
    if (root) {
      onRootChange(root);
    }
  };

  notify();

  const observer = new MutationObserver(notify);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['class'],
  });

  window.addEventListener('resize', notify);
  window.visualViewport?.addEventListener('resize', notify);
  window.visualViewport?.addEventListener('scroll', notify);

  return () => {
    observer.disconnect();
    window.removeEventListener('resize', notify);
    window.visualViewport?.removeEventListener('resize', notify);
    window.visualViewport?.removeEventListener('scroll', notify);
  };
}