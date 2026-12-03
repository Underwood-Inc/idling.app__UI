export interface ResolveFullscreenVisualizerHeightPxInput {
  playerTopPx: number;
}

/** Pixel height of the region above the radio player shell — independent of page content / ads flow. */
export function resolveFullscreenVisualizerHeightPx({
  playerTopPx,
}: ResolveFullscreenVisualizerHeightPxInput): number {
  return Math.max(0, Math.floor(playerTopPx));
}