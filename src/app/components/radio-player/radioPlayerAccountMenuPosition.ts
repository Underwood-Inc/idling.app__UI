export interface RadioPlayerAccountMenuRect {
  top: number;
  left: number;
  width: number;
  height: number;
  right: number;
  bottom: number;
}

export interface RadioPlayerAccountMenuViewport {
  width: number;
  height: number;
}

export type RadioPlayerAccountMenuPlacement = 'above' | 'below';

export interface RadioPlayerAccountMenuPosition {
  top: number;
  left: number;
  placement: RadioPlayerAccountMenuPlacement;
}

export interface ResolveRadioPlayerAccountMenuPositionInput {
  trigger: RadioPlayerAccountMenuRect;
  panel: RadioPlayerAccountMenuRect;
  viewport: RadioPlayerAccountMenuViewport;
  margin?: number;
  gap?: number;
}

const DEFAULT_MARGIN_PX = 16;
const DEFAULT_GAP_PX = 7;

export function domRectToAccountMenuRect(rect: DOMRect): RadioPlayerAccountMenuRect {
  return {
    top: rect.top,
    left: rect.left,
    width: rect.width,
    height: rect.height,
    right: rect.right,
    bottom: rect.bottom,
  };
}

export function resolveRadioPlayerAccountMenuPosition({
  trigger,
  panel,
  viewport,
  margin = DEFAULT_MARGIN_PX,
  gap = DEFAULT_GAP_PX,
}: ResolveRadioPlayerAccountMenuPositionInput): RadioPlayerAccountMenuPosition {
  const spaceAbove = trigger.top - margin;
  const spaceBelow = viewport.height - trigger.bottom - margin;
  const fitsAbove = spaceAbove >= panel.height + gap;
  const fitsBelow = spaceBelow >= panel.height + gap;

  let placement: RadioPlayerAccountMenuPlacement = 'above';
  if (!fitsAbove && fitsBelow) {
    placement = 'below';
  } else if (!fitsAbove && !fitsBelow) {
    placement = spaceBelow >= spaceAbove ? 'below' : 'above';
  }

  const top =
    placement === 'above'
      ? trigger.top - panel.height - gap
      : trigger.bottom + gap;

  let left = trigger.right - panel.width;
  const maxLeft = viewport.width - panel.width - margin;
  left = Math.max(margin, Math.min(left, maxLeft));

  return { top, left, placement };
}