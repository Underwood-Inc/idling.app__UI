import { describe, expect, test } from 'vitest';
import {
  isRadioShellAllowedPath,
  shouldHardNavigateToRadioShellStart,
} from './radioPwaNavigationPolicy';

describe('radioPwaNavigationPolicy', () => {
  test('when path is radio start or auth callback, shell allows the document', () => {
    expect(isRadioShellAllowedPath('/radio/desktop')).toBe(true);
    expect(isRadioShellAllowedPath('/radio/desktop/')).toBe(true);
    expect(isRadioShellAllowedPath('/auth/signin')).toBe(true);
    expect(isRadioShellAllowedPath('/auth/callback')).toBe(true);
  });

  test('when path is marketing or settings, shell is not allowed without navigation', () => {
    expect(isRadioShellAllowedPath('/')).toBe(false);
    expect(isRadioShellAllowedPath('/settings')).toBe(false);
  });

  test('when path is outside shell allowlist, installed shell should hard-navigate to start', () => {
    expect(shouldHardNavigateToRadioShellStart('/portfolio')).toBe(true);
    expect(shouldHardNavigateToRadioShellStart('/')).toBe(true);
  });

  test('when path is auth or start URL, installed shell should not hard-navigate', () => {
    expect(shouldHardNavigateToRadioShellStart('/auth/signin')).toBe(false);
    expect(shouldHardNavigateToRadioShellStart('/radio/desktop')).toBe(false);
  });
});