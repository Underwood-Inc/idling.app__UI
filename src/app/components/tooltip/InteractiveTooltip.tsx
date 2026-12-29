'use client';

import { resolveFloatingViewportBottomInsetPx } from '@molecules/layout/resolveFloatingViewportInsets';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import './InteractiveTooltip.css';
import {
  resolveCursorTooltipPosition,
  type CursorTooltipAnchor
} from './resolveCursorTooltipPosition';

interface InteractiveTooltipProps {
  content: React.ReactNode;
  children: React.ReactNode;
  isInsideParagraph?: boolean;
  disabled?: boolean;
  delay?: number; // Delay before showing tooltip in milliseconds
  className?: string; // Additional CSS class for tooltip wrapper
  triggerOnClick?: boolean; // If true, tooltip shows/hides on click instead of hover
  triggerOnRightClick?: boolean; // If true, tooltip shows on right-click (context menu style)
  onClose?: () => void; // Callback when tooltip closes
  onShow?: () => void; // Callback when tooltip is about to show
  show?: boolean; // If provided, controls tooltip visibility programmatically
}

// Utility function to detect mobile devices
const isMobileDevice = () => {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(hover: none) and (pointer: coarse)').matches
  );
};

export const InteractiveTooltip: React.FC<InteractiveTooltipProps> = ({
  content,
  children,
  isInsideParagraph = false,
  disabled = false,
  delay = 300,
  className = '',
  triggerOnClick = false,
  triggerOnRightClick = false,
  onClose,
  onShow,
  show
}) => {
  const [showTooltip, setShowTooltip] = useState(false);
  const [position, setPosition] = useState({ top: 0, left: 0 });
  const [positioned, setPositioned] = useState(false);
  const [mounted, setMounted] = useState(false);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const tooltipContentRef = useRef<HTMLDivElement>(null);
  const hideTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isHoveringRef = useRef(false);
  const liveCursorRef = useRef<CursorTooltipAnchor>({ x: 0, y: 0 });
  const hasLiveCursorRef = useRef(false);
  const showAnchorRef = useRef<CursorTooltipAnchor | null>(null);

  // Store latest callbacks in refs to avoid dependency issues
  const onShowRef = useRef(onShow);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onShowRef.current = onShow;
    onCloseRef.current = onClose;
  }, [onShow, onClose]);

  const rememberCursor = (event: { clientX: number; clientY: number }) => {
    liveCursorRef.current = { x: event.clientX, y: event.clientY };
    hasLiveCursorRef.current = true;
  };

  const freezeShowAnchor = () => {
    showAnchorRef.current = hasLiveCursorRef.current
      ? { ...liveCursorRef.current }
      : null;
  };

  // Sync external show prop with internal state
  useEffect(() => {
    if (show !== undefined) {
      if (show) {
        freezeShowAnchor();
      } else {
        showAnchorRef.current = null;
        setPositioned(false);
      }
      setShowTooltip(show);
      if (show && onShowRef.current) {
        onShowRef.current();
      } else if (!show && onCloseRef.current) {
        onCloseRef.current();
      }
    }
  }, [show]);

  // Function to close tooltip programmatically
  const closeTooltip = () => {
    showAnchorRef.current = null;
    setPositioned(false);
    if (show === undefined) {
      // Only control internal state if not controlled by show prop
      setShowTooltip(false);
    }
    if (onCloseRef.current) {
      onCloseRef.current();
    }
  };

  // Ensure component is mounted before rendering portal
  useEffect(() => {
    setMounted(true);
  }, []);

  const updatePosition = useCallback((): boolean => {
    const tooltipEl = tooltipContentRef.current;
    const triggerEl = tooltipRef.current;
    if (!tooltipEl || !triggerEl) return false;

    // Special positioning for search overlay tooltips
    if (className.includes('search-overlay-tooltip')) {
      const triggerRect = triggerEl.getBoundingClientRect();
      const top = triggerRect.bottom + 4;
      const left = triggerRect.left;

      tooltipEl.style.visibility = 'visible';
      tooltipEl.style.width = `${triggerRect.width}px`;
      setPosition({ top, left });
      setPositioned(true);
      return true;
    }

    tooltipEl.style.position = 'fixed';
    tooltipEl.style.transform = 'none';
    tooltipEl.style.maxHeight = 'none';
    tooltipEl.style.maxWidth = 'none';
    tooltipEl.offsetHeight;
    const tooltipRect = tooltipEl.getBoundingClientRect();
    if (tooltipRect.width < 1 || tooltipRect.height < 1) {
      return false;
    }

    const triggerRect = triggerEl.getBoundingClientRect();
    const anchor =
      showAnchorRef.current ??
      (hasLiveCursorRef.current
        ? liveCursorRef.current
        : {
            x: triggerRect.left + triggerRect.width / 2,
            y: triggerRect.top + triggerRect.height / 2
          });

    const dockInset = resolveFloatingViewportBottomInsetPx();
    const resolved = resolveCursorTooltipPosition({
      anchor,
      tooltip: { width: tooltipRect.width, height: tooltipRect.height },
      viewport: {
        width: window.innerWidth,
        height: window.innerHeight - dockInset
      }
    });

    if (resolved.maxHeight) {
      tooltipEl.style.maxHeight = `${resolved.maxHeight}px`;
      tooltipEl.style.overflowY = 'auto';
    } else {
      tooltipEl.style.maxHeight = '';
      tooltipEl.style.overflowY = '';
    }
    if (resolved.maxWidth) {
      tooltipEl.style.maxWidth = `${resolved.maxWidth}px`;
      tooltipEl.style.overflowX = 'hidden';
    } else {
      tooltipEl.style.maxWidth = '';
      tooltipEl.style.overflowX = '';
    }

    setPosition({ top: resolved.top, left: resolved.left });
    setPositioned(true);
    return true;
  }, [className]);

  useEffect(() => {
    if (!showTooltip) {
      setPositioned(false);
      return undefined;
    }

    let frames = 0;
    let rafId = 0;
    const measure = () => {
      frames += 1;
      if (updatePosition() || frames >= 8) {
        return;
      }
      rafId = window.requestAnimationFrame(measure);
    };
    rafId = window.requestAnimationFrame(measure);

    const handleResize = () => {
      updatePosition();
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
    };
  }, [showTooltip, updatePosition]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        showTooltip &&
        tooltipContentRef.current &&
        !tooltipContentRef.current.contains(event.target as Node) &&
        tooltipRef.current &&
        !tooltipRef.current.contains(event.target as Node)
      ) {
        closeTooltip();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showTooltip]);

  const handleMouseEnter = (event: React.MouseEvent) => {
    rememberCursor(event);

    // Don't handle mouse events if controlled by show prop
    if (show !== undefined) return;

    // On mobile, don't trigger hover events
    const isMobile = isMobileDevice();
    if (disabled || triggerOnClick || isMobile) return;

    isHoveringRef.current = true;
    if (hideTimeoutRef.current) {
      clearTimeout(hideTimeoutRef.current);
    }
    const timeout = setTimeout(() => {
      freezeShowAnchor();
      if (onShowRef.current) {
        onShowRef.current(); // Call onShow callback before showing tooltip
      }
      setShowTooltip(true);
    }, delay);
    hideTimeoutRef.current = timeout;
  };

  const handleMouseMove = (event: React.MouseEvent) => {
    rememberCursor(event);
  };

  const handleMouseLeave = () => {
    // Don't handle mouse events if controlled by show prop
    if (show !== undefined) return;

    // On mobile, don't trigger mouse leave events
    const isMobile = isMobileDevice();
    if (triggerOnClick || isMobile) return;

    isHoveringRef.current = false;
    if (hideTimeoutRef.current) {
      clearTimeout(hideTimeoutRef.current);
    }
    const timeout = setTimeout(() => {
      if (!isHoveringRef.current) {
        showAnchorRef.current = null;
        setPositioned(false);
        setShowTooltip(false);
      }
    }, 300); // Longer delay for interactive content
    hideTimeoutRef.current = timeout;
  };

  const handleClick = (event: React.MouseEvent) => {
    // Don't handle click events if controlled by show prop
    if (show !== undefined) return;

    if (disabled) return;

    rememberCursor(event);
    freezeShowAnchor();

    // On mobile, always use click mode regardless of triggerOnClick setting
    const isMobile = isMobileDevice();

    if (!triggerOnClick && !triggerOnRightClick && !isMobile) return;

    const newShowState = !showTooltip;

    if (newShowState && onShow) {
      onShow(); // Call onShow callback before showing tooltip
    }

    if (!newShowState) {
      showAnchorRef.current = null;
      setPositioned(false);
    }

    setShowTooltip(newShowState);

    if (!newShowState && onClose) {
      onClose();
    }
  };

  const handleContextMenu = (event: React.MouseEvent) => {
    // Don't handle context menu if controlled by show prop or not enabled
    if (show !== undefined || !triggerOnRightClick || disabled) return;

    event.preventDefault();

    rememberCursor(event);
    freezeShowAnchor();

    if (onShow) {
      onShow(); // Call onShow callback before showing tooltip
    }

    setShowTooltip(true);
  };

  const handleTooltipMouseEnter = () => {
    if (triggerOnClick || isMobileDevice()) return; // Don't use hover logic in click mode or on mobile

    isHoveringRef.current = true;
    if (hideTimeoutRef.current) {
      clearTimeout(hideTimeoutRef.current);
    }
  };

  const handleTooltipMouseLeave = () => {
    if (triggerOnClick || isMobileDevice()) return; // Don't use hover logic in click mode or on mobile

    isHoveringRef.current = false;
    handleMouseLeave();
  };

  // Cleanup timeouts on unmount
  useEffect(() => {
    return () => {
      if (hideTimeoutRef.current) {
        clearTimeout(hideTimeoutRef.current);
      }
    };
  }, []);

  // Clone content and pass closeTooltip function if it's a React element
  const enhancedContent = React.isValidElement(content)
    ? React.cloneElement(content as React.ReactElement<any>, {
        // Only pass closeTooltip to React components, not DOM elements
        ...(typeof (content as any).type === 'function' ? { closeTooltip } : {})
      })
    : content;

  const Wrapper = isInsideParagraph ? 'span' : 'div';

  return (
    <>
      <Wrapper
        ref={tooltipRef}
        onMouseEnter={handleMouseEnter}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        onClick={handleClick}
        onContextMenu={handleContextMenu}
        style={{ display: 'inline-block' }}
      >
        {children}
      </Wrapper>
      {mounted &&
        (show !== undefined ? show : showTooltip) &&
        content &&
        createPortal(
          <div
            ref={tooltipContentRef}
            className={`link-tooltip interactive-tooltip glass-border-heavy${className ? ` ${className}` : ''} ${(show !== undefined ? show : showTooltip) && positioned ? 'visible' : ''}`}
            data-positioned={positioned ? 'true' : 'false'}
            onMouseEnter={handleTooltipMouseEnter}
            onMouseLeave={handleTooltipMouseLeave}
            style={{
              position: 'fixed',
              top: position.top,
              left: position.left,
              zIndex: (() => {
                // Check if we're inside a modal by looking for modal-context ancestor
                const isInModal =
                  tooltipRef.current?.closest('.modal-context') !== null;

                if (className.includes('search-overlay-tooltip')) {
                  return isInModal ? 10000002 : 10100;
                }
                return isInModal ? 10000001 : 10001;
              })(),
              // Protected background styles - components cannot override these
              background: 'var(--tooltip-glass-bg) !important',
              backdropFilter: 'var(--tooltip-glass-blur) !important',
              WebkitBackdropFilter: 'var(--tooltip-glass-blur) !important',
              border: '1px solid var(--tooltip-glass-border) !important',
              boxShadow: 'var(--tooltip-glass-shadow) !important',
              // Search overlay specific styles
              ...(className.includes('search-overlay-tooltip') && {
                maxHeight: '200px',
                overflowY: 'auto' as const,
                overflowX: 'hidden' as const
              }),
              // Only allow transparent background for author-tooltip-wrapper
              ...(className === 'author-tooltip-wrapper' && {
                background: 'transparent !important',
                backdropFilter: 'none !important',
                WebkitBackdropFilter: 'none !important',
                border: 'none !important',
                boxShadow: 'none !important'
              })
            }}
            data-testid="interactive-tooltip"
          >
            {enhancedContent}
          </div>,
          document.body
        )}
    </>
  );
};
