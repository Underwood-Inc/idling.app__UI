import { buildRadioDesktopPageMetadata } from '@molecules/i18n/idlingMeta';
import type { Metadata } from 'next';
import { RadioDesktopAppSurface } from './RadioDesktopAppSurface';

export const metadata: Metadata = buildRadioDesktopPageMetadata();

/** Standalone Idling Radio surface — player, visualizer, and session via shared providers. */
export default function RadioDesktopPage() {
  return <RadioDesktopAppSurface />;
}