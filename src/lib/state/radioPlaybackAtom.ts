import { atom } from 'jotai';
import type { RadioPlaybackInfo } from '@lib/radio/radioPlaybackTypes';

export const radioPlaybackInfoAtom = atom<RadioPlaybackInfo | null>(null);

/** Mount-time hydration for signed-in users; live envelope updates do not re-drive the player. */
export type RadioPlaybackHydrationKind = 'guest' | 'pending' | 'ready';

export interface RadioPlaybackHydrationState {
  kind: RadioPlaybackHydrationKind;
}

export const radioPlaybackHydrationAtom = atom<RadioPlaybackHydrationState>({
  kind: 'guest',
});