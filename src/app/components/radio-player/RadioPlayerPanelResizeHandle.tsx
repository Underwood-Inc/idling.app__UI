'use client';

import { SiteIcon } from '@molecules/lucide/SiteIcon';
import { useRadioCopy } from './useRadioCopy';
import styles from './RadioPlayerPanelResizeHandle.module.css';

export interface RadioPlayerPanelResizeHandleProps {
  panelHeightPx: number | null;
  onBeginResize: (clientY: number) => void;
  onResetHeight: () => void;
  onCollapse: () => void;
}

export function RadioPlayerPanelResizeHandle({
  panelHeightPx,
  onBeginResize,
  onResetHeight,
  onCollapse,
}: RadioPlayerPanelResizeHandleProps) {
  const { aria } = useRadioCopy();

  return (
  <div className={styles.panelResizeHandleWrap}>
      <div
        role="separator"
        aria-orientation="horizontal"
        aria-label={aria.dragToResizePanel}
        aria-valuenow={panelHeightPx ?? undefined}
        data-panel-resize-handle="true"
        className={styles.panelResizeHandle}
        data-mappy-cursor="ns-resize"
        onPointerDown={(event) => {
          event.preventDefault();
          event.currentTarget.setPointerCapture(event.pointerId);
          onBeginResize(event.clientY);
        }}
        onDoubleClick={() => {
          onResetHeight();
        }}
      />
      <button
        type="button"
        className={`${styles.panelResizeCollapse} no-glass`}
        aria-label={aria.collapsePanel}
        title={aria.collapsePanel}
        data-testid="radio-panel-collapse"
        onClick={() => {
          onCollapse();
        }}
      >
        <SiteIcon id="arrowDown" sizeRem={0.85} title="" />
      </button>
    </div>
  );
}