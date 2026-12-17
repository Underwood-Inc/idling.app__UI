import { isRadioPwaStartPath } from './isRadioPwaStartPath';
import { isRadioShellAuxiliaryPath } from './isRadioShellAuxiliaryPath';

/**
 * Single policy for installed radio shell routing (PWA / Tauri).
 * Start URL plus auth/OAuth callbacks — everything else hard-navigates to start.
 */
export function isRadioShellAllowedPath(pathname: string): boolean {
  return (
    isRadioPwaStartPath(pathname) || isRadioShellAuxiliaryPath(pathname)
  );
}

/** When true, the installed shell should `location.replace` to the manifest start URL. */
export function shouldHardNavigateToRadioShellStart(pathname: string): boolean {
  return !isRadioShellAllowedPath(pathname);
}