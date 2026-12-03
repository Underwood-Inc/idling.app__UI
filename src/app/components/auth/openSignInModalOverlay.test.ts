import { describe, expect, test } from 'vitest';
import type { OverlayConfig } from '@lib/context/OverlayContext';
import { SIGN_IN_MODAL_OVERLAY_ID } from '@molecules/auth/signInModalOverlay';
import { openSignInModalOverlay } from './openSignInModalOverlay';

describe('openSignInModalOverlay', () => {
  /**
   * @description Sign-in from nav or radio must open the shared modal overlay, not only /auth/signin.
   */
  test('[FR-AUTH-003] registers sign-in modal overlay with optional redirect', () => {
    const configs: OverlayConfig[] = [];

    openSignInModalOverlay({
      openOverlay: (config) => configs.push(config),
      closeOverlay: () => undefined,
      redirectTo: '/coins',
    });

    expect(configs).toHaveLength(1);
    expect(configs[0]?.id).toBe(SIGN_IN_MODAL_OVERLAY_ID);
    expect(configs[0]?.type).toBe('modal');
    expect(configs[0]?.props?.redirectTo).toBe('/coins');
    expect(configs[0]?.props?.navigationMode).toBe('modal');
  });
});