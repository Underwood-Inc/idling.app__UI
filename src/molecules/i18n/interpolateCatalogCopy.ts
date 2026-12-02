export interface CatalogInterpolationVars {
  provider?: string;
}

export function interpolateCatalogCopy(
  template: string,
  vars: CatalogInterpolationVars
): string {
  let result = template;
  if (vars.provider !== undefined) {
    result = result.replaceAll('{provider}', vars.provider);
  }
  return result;
}