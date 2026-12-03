import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { subscribeUiOverlayPortalRoot } from './resolveUiOverlayPortalRoot';

describe('subscribeUiOverlayPortalRoot', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
    document.documentElement.className = '';
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  /**
   * @description Radio PWA enters visualizer after first paint; modals must follow portal fallback.
   * @priority critical
   */
  test('[FR-AUTH-001] switches portal target to body when visualizer-mode hides overlay-portal', async () => {
    const portal = document.createElement('div');
    portal.id = 'overlay-portal';
    document.body.appendChild(portal);

    const roots: HTMLElement[] = [];

    vi.spyOn(window, 'getComputedStyle').mockImplementation((element) => {
      const el = element as HTMLElement;
      const hiddenPortal =
        document.documentElement.classList.contains('visualizer-mode') && el.id === 'overlay-portal';
      return {
        display: hiddenPortal ? 'none' : 'block',
        visibility: 'visible',
      } as CSSStyleDeclaration;
    });

    const unsubscribe = subscribeUiOverlayPortalRoot({
      onRootChange: (root) => roots.push(root),
    });

    expect(roots.at(-1)).toBe(portal);

    document.documentElement.classList.add('visualizer-mode');

    await new Promise<void>((resolve) => {
      requestAnimationFrame(() => resolve());
    });

    expect(roots.at(-1)).toBe(document.body);

    unsubscribe();
  });
});