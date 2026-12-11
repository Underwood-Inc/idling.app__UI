import { IDLING_RADIO_PWA_SHELL_HEADER } from './constants';

export interface RadioAppShellRequestHeaders {
  get(name: string): string | null;
}

/** Server: edge proxy tagged this navigation as the radio-only app shell. */
export function isRadioAppShellRequest(
  headerList: RadioAppShellRequestHeaders
): boolean {
  return headerList.get(IDLING_RADIO_PWA_SHELL_HEADER) === '1';
}