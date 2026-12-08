import { checkIdlingOrgSessionFromBrowser } from './checkIdlingOrgSession';

const CONFIRM_LOGOUT_GAP_MS = 400;

/**
 * Avoid booting NextAuth on a single /auth/me or /auth/refresh blip (PWA wake, 502, race).
 * Fleet logout: cookies are gone — both probes return `logged_out`.
 */
export async function confirmIdlingOrgSessionLoggedOutFromBrowser(): Promise<boolean> {
  const first = await checkIdlingOrgSessionFromBrowser();
  if (first.status !== 'logged_out') {
    return false;
  }
  await new Promise((resolve) => setTimeout(resolve, CONFIRM_LOGOUT_GAP_MS));
  const second = await checkIdlingOrgSessionFromBrowser();
  return second.status === 'logged_out';
}