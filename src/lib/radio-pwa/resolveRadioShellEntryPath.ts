import { IDLING_RADIO_DESKTOP_APP_PATH, IDLING_RADIO_PWA_START_PATH } from './constants';
import { isTauriWebviewClient } from './isTauriWebviewClient';

/** Home document for the current radio shell host (installed PWA vs Tauri desktop). */
export function resolveRadioShellEntryPath(): string {
  if (isTauriWebviewClient()) {
    return IDLING_RADIO_DESKTOP_APP_PATH;
  }

  return IDLING_RADIO_PWA_START_PATH;
}