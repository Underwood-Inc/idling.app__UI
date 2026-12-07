export function cookieHeaderHasName(cookieHeader: string, name: string): boolean {
  const pattern = new RegExp(`(?:^|;\\s*)${name}=`, 'i');
  return pattern.test(cookieHeader);
}