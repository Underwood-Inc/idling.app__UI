import { describe, expect, test, vi, beforeEach, afterEach } from 'vitest';
import {
  isRadioPlayerAccountMenuPortalVisible,
  resolveRadioPlayerAccountMenuPortalRoot,
} from './radioPlayerAccountMenuPortal';

describe('radioPlayerAccountMenuPortal', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  test('[radio-account-menu] treats display:none overlay portal as unavailable', () => {
    const portal = document.createElement('div');
    portal.id = 'overlay-portal';
    document.body.appendChild(portal);

    vi.spyOn(window, 'getComputedStyle').mockReturnValue({
      display: 'none',
      visibility: 'visible',
    } as CSSStyleDeclaration);

    expect(isRadioPlayerAccountMenuPortalVisible(portal)).toBe(false);
    expect(resolveRadioPlayerAccountMenuPortalRoot()).toBe(document.body);
  });

  test('[radio-account-menu] uses overlay portal when visible', () => {
    const portal = document.createElement('div');
    portal.id = 'overlay-portal';
    document.body.appendChild(portal);

    vi.spyOn(window, 'getComputedStyle').mockReturnValue({
      display: 'block',
      visibility: 'visible',
    } as CSSStyleDeclaration);

    expect(resolveRadioPlayerAccountMenuPortalRoot()).toBe(portal);
  });
});