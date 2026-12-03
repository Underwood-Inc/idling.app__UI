import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import {
  isUiOverlayPortalVisible,
  resolveUiOverlayPortalRoot,
} from './resolveUiOverlayPortalRoot';

describe('resolveUiOverlayPortalRoot', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  /**
   * @description Visualizer / radio PWA hides #overlay-portal; overlays must mount on body.
   */
  test('[FR-AUTH-001] falls back to body when overlay portal is display none', () => {
    const portal = document.createElement('div');
    portal.id = 'overlay-portal';
    document.body.appendChild(portal);

    vi.spyOn(window, 'getComputedStyle').mockReturnValue({
      display: 'none',
      visibility: 'visible',
    } as CSSStyleDeclaration);

    expect(isUiOverlayPortalVisible(portal)).toBe(false);
    expect(resolveUiOverlayPortalRoot()).toBe(document.body);
  });

  test('[FR-AUTH-001] uses overlay portal when visible', () => {
    const portal = document.createElement('div');
    portal.id = 'overlay-portal';
    document.body.appendChild(portal);

    vi.spyOn(window, 'getComputedStyle').mockReturnValue({
      display: 'block',
      visibility: 'visible',
    } as CSSStyleDeclaration);

    expect(resolveUiOverlayPortalRoot()).toBe(portal);
  });
});