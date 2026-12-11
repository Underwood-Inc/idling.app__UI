import { isRadioShellClient } from './isRadioShellClient';

/** Tags `<html>` for radio-only shell styles (PWA, Tauri, or context cookie). */
export function syncRadioPwaDomContext(): void {
  if (isRadioShellClient()) {
    document.documentElement.dataset.radioPwa = 'standalone';
    return;
  }

  delete document.documentElement.dataset.radioPwa;
}
