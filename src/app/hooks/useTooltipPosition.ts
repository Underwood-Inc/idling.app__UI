import { resolveFloatingViewportBottomInsetPx } from '@molecules/layout/resolveFloatingViewportInsets';
import {
  resolveCursorTooltipPosition,
  type CursorTooltipAnchor
} from '../components/tooltip/resolveCursorTooltipPosition';
import { RefObject, useCallback, useState } from 'react';

export interface TooltipPanelPosition {
  top: number;
  left: number;
}

export const useTooltipPosition = (
  tooltipRef: RefObject<HTMLElement | null>,
  tooltipContentRef: RefObject<HTMLElement | null>,
  cursorRef?: RefObject<CursorTooltipAnchor | null>
) => {
  const [position, setPosition] = useState<TooltipPanelPosition>({
    top: 0,
    left: 0
  });

  const updatePosition = useCallback((): boolean => {
    if (!tooltipRef.current || !tooltipContentRef.current) return false;

    const tooltipRect = tooltipContentRef.current.getBoundingClientRect();
    if (tooltipRect.width <= 0 || tooltipRect.height <= 0) return false;

    const viewportWidth = window.innerWidth;
    const dockInset = resolveFloatingViewportBottomInsetPx();
    const viewportHeight = window.innerHeight - dockInset;
    const PADDING = 8;

    const cursor = cursorRef?.current;
    if (cursor) {
      const placed = resolveCursorTooltipPosition({
        anchor: cursor,
        tooltip: { width: tooltipRect.width, height: tooltipRect.height },
        viewport: { width: viewportWidth, height: viewportHeight },
        padding: PADDING
      });
      setPosition({ top: placed.top, left: placed.left });
      return true;
    }

    const triggerRect = tooltipRef.current.getBoundingClientRect();

    let top = triggerRect.bottom + PADDING;
    let left =
      triggerRect.left + triggerRect.width / 2 - tooltipRect.width / 2;

    const spaceBelow = viewportHeight - triggerRect.bottom;
    const spaceAbove = triggerRect.top;
    const tooltipHeight = tooltipRect.height;

    if (spaceBelow < tooltipHeight + PADDING && spaceAbove > spaceBelow) {
      top = triggerRect.top - tooltipHeight - PADDING;
    }

    if (left < PADDING) {
      left = PADDING;
    } else if (left + tooltipRect.width > viewportWidth - PADDING) {
      left = viewportWidth - tooltipRect.width - PADDING;
    }

    if (top < PADDING) {
      top = PADDING;
    } else if (top + tooltipHeight > viewportHeight - PADDING) {
      if (spaceAbove > spaceBelow) {
        top = Math.max(PADDING, triggerRect.top - tooltipHeight - PADDING);
      } else {
        top = viewportHeight - tooltipHeight - PADDING;
      }
    }

    setPosition({ top, left });
    return true;
  }, [tooltipRef, tooltipContentRef, cursorRef]);

  return { position, updatePosition };
};