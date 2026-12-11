import { IDLING_RADIO_DESKTOP_APP_PATH } from './constants';

export function isRadioDesktopAppPath(pathname: string): boolean {
  if (pathname === IDLING_RADIO_DESKTOP_APP_PATH) {
    return true;
  }
  return pathname.startsWith(`${IDLING_RADIO_DESKTOP_APP_PATH}/`);
}