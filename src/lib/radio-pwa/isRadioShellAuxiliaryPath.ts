/** Auth and OAuth callbacks allowed inside a constrained radio shell navigation. */
export function isRadioShellAuxiliaryPath(pathname: string): boolean {
  return pathname.startsWith('/auth/');
}