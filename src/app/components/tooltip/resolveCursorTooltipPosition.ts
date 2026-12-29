export interface CursorTooltipAnchor {
  x: number;
  y: number;
}

export interface CursorTooltipSize {
  width: number;
  height: number;
}

export interface CursorTooltipViewport {
  width: number;
  height: number;
}

export interface ResolveCursorTooltipPositionInput {
  anchor: CursorTooltipAnchor;
  tooltip: CursorTooltipSize;
  viewport: CursorTooltipViewport;
  padding?: number;
  cursorOffset?: number;
}

export interface CursorTooltipPosition {
  top: number;
  left: number;
  maxHeight?: number;
  maxWidth?: number;
}

const DEFAULT_PADDING_PX = 8;
const DEFAULT_CURSOR_OFFSET_PX = 10;

/**
 * Place a fixed tooltip beside the pointer, flipping and clamping so it stays
 * inside the usable viewport (caller subtracts dock/safe-area insets).
 */
export function resolveCursorTooltipPosition({
  anchor,
  tooltip,
  viewport,
  padding = DEFAULT_PADDING_PX,
  cursorOffset = DEFAULT_CURSOR_OFFSET_PX
}: ResolveCursorTooltipPositionInput): CursorTooltipPosition {
  const spaceAbove = anchor.y;
  const spaceBelow = viewport.height - anchor.y;

  let top: number;
  let maxHeight: number | undefined;

  const belowPosition = anchor.y + cursorOffset;
  const abovePosition = anchor.y - tooltip.height - cursorOffset;

  if (belowPosition + tooltip.height <= viewport.height - padding) {
    top = belowPosition;
  } else if (abovePosition >= padding) {
    top = abovePosition;
  } else if (spaceBelow > spaceAbove) {
    top = Math.max(padding, belowPosition);
    const availableHeight = viewport.height - top - padding;
    if (tooltip.height > availableHeight) {
      maxHeight = availableHeight;
    }
  } else {
    const availableHeight = anchor.y - cursorOffset - padding;
    if (tooltip.height > availableHeight) {
      maxHeight = availableHeight;
      top = padding;
    } else {
      top = Math.max(padding, abovePosition);
    }
  }

  const usedHeight = maxHeight ?? tooltip.height;
  if (top + usedHeight > viewport.height - padding) {
    top = Math.max(padding, viewport.height - usedHeight - padding);
  }

  let left: number;
  let maxWidth: number | undefined;

  const rightPosition = anchor.x + cursorOffset;
  const leftPosition = anchor.x - tooltip.width - cursorOffset;
  const centerPosition = anchor.x - tooltip.width / 2;

  if (rightPosition + tooltip.width <= viewport.width - padding) {
    left = rightPosition;
  } else if (leftPosition >= padding) {
    left = leftPosition;
  } else if (
    centerPosition >= padding &&
    centerPosition + tooltip.width <= viewport.width - padding
  ) {
    left = centerPosition;
  } else {
    left = Math.max(
      padding,
      Math.min(centerPosition, viewport.width - tooltip.width - padding)
    );

    if (left < padding || left + tooltip.width > viewport.width - padding) {
      const availableWidth = viewport.width - padding * 2;
      if (tooltip.width > availableWidth) {
        maxWidth = availableWidth;
      }
      left = padding;
    }
  }

  const usedWidth = maxWidth ?? tooltip.width;
  if (left + usedWidth > viewport.width - padding) {
    left = Math.max(padding, viewport.width - usedWidth - padding);
  }

  return { top, left, maxHeight, maxWidth };
}
