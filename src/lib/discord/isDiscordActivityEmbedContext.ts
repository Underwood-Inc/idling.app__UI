/** True when this document is loaded as a Discord Activity (Embedded App SDK host). */
export function isDiscordActivityEmbedContext(): boolean {
  if (typeof window === 'undefined') {
    return false;
  }

  const { hostname, search } = window.location;
  if (hostname.endsWith('discordsays.com')) {
    return true;
  }

  const params = new URLSearchParams(search);
  if (params.has('frame_id') || params.has('instance_id')) {
    return true;
  }

  return false;
}