export interface FloatingViewportInsets {
  bottomPx: number;
}

const DEFAULT_IRP_BAR_HEIGHT_PX = 88;
const DEFAULT_DOCK_BOTTOM_GAP_PX = 12;

function parseCssLengthPx(raw: string): number | null {
  const value = raw.trim();
  if (!value) {
    return null;
  }
  if (value.endsWith('px')) {
    const parsed = Number.parseFloat(value);
    return Number.isFinite(parsed) ? parsed : null;
  }
  if (value.endsWith('rem') && typeof document !== 'undefined') {
    const rootFont =
      Number.parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
    const parsed = Number.parseFloat(value);
    return Number.isFinite(parsed) ? parsed * rootFont : null;
  }
  const parsed = Number.parseFloat(value);
  return Number.isFinite(parsed) ? parsed : null;
}

/** Treat the fixed radio dock as reserved space at the bottom of the visual viewport. */
export function resolveFloatingViewportBottomInsetPx(): number {
  if (typeof document === 'undefined') {
    return DEFAULT_IRP_BAR_HEIGHT_PX + DEFAULT_DOCK_BOTTOM_GAP_PX;
  }
  if (!document.body.classList.contains('has-radio-player')) {
    return 0;
  }

  const rootStyle = getComputedStyle(document.documentElement);
  const barHeight =
    parseCssLengthPx(rootStyle.getPropertyValue('--irp-bar-height')) ??
    DEFAULT_IRP_BAR_HEIGHT_PX;
  const dockGap =
    parseCssLengthPx(rootStyle.getPropertyValue('--irp-dock-bottom-gap')) ??
    DEFAULT_DOCK_BOTTOM_GAP_PX;

  return barHeight + dockGap + 8;
}

export function resolveFloatingViewportInsets(): FloatingViewportInsets {
  return {
    bottomPx: resolveFloatingViewportBottomInsetPx(),
  };
}