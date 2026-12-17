import { NAV_PATHS } from '@lib/routes';
import { redirect } from 'next/navigation';

/** Legacy OAuth unlink UI removed — Idling org OTP is the only sign-in path. */
export default function UnlinkAccountPage() {
  redirect(NAV_PATHS.SIGNIN);
}