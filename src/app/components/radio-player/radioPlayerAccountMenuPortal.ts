export function isRadioPlayerAccountMenuPortalVisible(element: HTMLElement): boolean {
  const style = window.getComputedStyle(element);
  return style.display !== 'none' && style.visibility !== 'hidden';
}

/**
 * Prefer #overlay-portal when it is mounted and visible; otherwise document.body.
 * Visualizer mode hides #overlay-portal, so menus must not portal there.
 */
export function resolveRadioPlayerAccountMenuPortalRoot(): HTMLElement | null {
  if (typeof document === 'undefined') {
    return null;
  }

  const portal = document.getElementById('overlay-portal');
  if (portal instanceof HTMLElement && isRadioPlayerAccountMenuPortalVisible(portal)) {
    return portal;
  }

  return document.body;
}