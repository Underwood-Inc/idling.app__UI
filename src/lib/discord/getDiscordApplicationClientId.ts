/** Public Discord OAuth client / application id (Activity iframe + browser). */
export function getDiscordApplicationClientId(): string | null {
  const raw = process.env.NEXT_PUBLIC_DISCORD_APPLICATION_ID?.trim();
  return raw && raw.length > 0 ? raw : null;
}