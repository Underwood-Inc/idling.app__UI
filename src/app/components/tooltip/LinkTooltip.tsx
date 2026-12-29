'use client';

import { OCE } from '@lib/oce';
import { useSession } from 'next-auth/react';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useTooltipCache } from '../../hooks/useTooltipCache';
import { useTooltipHandlers } from '../../hooks/useTooltipHandlers';
import { useTooltipPosition } from '../../hooks/useTooltipPosition';
import { useTooltipState } from '../../hooks/useTooltipState';
import './LinkTooltip.css';
import { TooltipContent } from './TooltipContent';
import { TooltipModal } from './TooltipModal';
import type { CursorTooltipAnchor } from './resolveCursorTooltipPosition';

interface LinkTooltipProps {
  url: string;
  children: React.ReactNode;
  enableExtendedPreview?: boolean;
  enableCtrlClick?: boolean;
  cacheDuration?: number;
  isInsideParagraph?: boolean;
  className?: string;
}

export const LinkTooltip: React.FC<LinkTooltipProps> = ({
  url,
  children,
  enableExtendedPreview = false,
  enableCtrlClick = false,
  cacheDuration,
  isInsideParagraph = false,
  className
}) => {
  const tooltipRef = useRef<HTMLDivElement>(null);
  const tooltipContentRef = useRef<HTMLDivElement>(null);
  const modalContentRef = useRef<HTMLDivElement>(null);
  const lastSessionIdRef = useRef<string | null>(null);
  const cursorRef = useRef<CursorTooltipAnchor | null>(null);
  const [positioned, setPositioned] = useState(false);

  const { data: session } = useSession();
  const state = useTooltipState();
  const cache = useTooltipCache(url, cacheDuration);
  const { position, updatePosition } = useTooltipPosition(
    tooltipRef,
    tooltipContentRef,
    cursorRef
  );

  const fetchPreview = useCallback(async () => {
    if (!state.shouldFetchRef.current) return;
    state.shouldFetchRef.current = false;

    state.setLoading(true);
    state.setError(null);

    const cached = cache.getCachedData(url);
    if (cached) {
      state.setTooltipData(cached.data);
      cache.setIsCached(true);
      cache.setLastUpdated(new Date(cached.timestamp));
      state.setLoading(false);
      return;
    }

    try {
      const response = await OCE.fetch(
        `/api/link-preview?url=${encodeURIComponent(url)}`
      );

      if (!response.ok) {
        // Handle auth failures differently from other errors
        if (response.status === 401 || response.status === 403) {
          state.setError('Login required to view this preview');
        } else if (response.status === 404) {
          state.setError('Preview not found for this URL');
        } else {
          state.setError(`Failed to fetch preview (${response.status})`);
        }
        return;
      }

      const data = await response.json();
      state.setTooltipData(data);
      cache.setCachedData(url, data);
      cache.setIsCached(false);
      cache.setLastUpdated(new Date());
    } catch (err) {
      // Network or parsing errors
      state.setError(
        err instanceof Error ? err.message : 'Failed to load preview'
      );
    } finally {
      state.setLoading(false);
    }
  }, [url, cache, state]);

  const handleRefresh = useCallback(async () => {
    state.setLoading(true);
    state.setError(null);
    try {
      const response = await OCE.fetch(
        `/api/link-preview?url=${encodeURIComponent(url)}`
      );

      if (!response.ok) {
        // Handle auth failures differently from other errors
        if (response.status === 401 || response.status === 403) {
          state.setError('Login required to view this preview');
        } else if (response.status === 404) {
          state.setError('Preview not found for this URL');
        } else {
          state.setError(`Failed to fetch preview (${response.status})`);
        }
        return;
      }

      const data = await response.json();
      state.setTooltipData(data);
      cache.setCachedData(url, data);
    } catch (err) {
      // Network or parsing errors
      state.setError(
        err instanceof Error ? err.message : 'Failed to load preview'
      );
    } finally {
      state.setLoading(false);
    }
  }, [url, cache, state]);

  const handleClearCache = useCallback(() => {
    cache.clearAllCache();
    state.shouldFetchRef.current = true;
    state.setTooltipData(null);
    state.setError(null);
    void fetchPreview();
  }, [cache, state, fetchPreview]);

  const handlers = useTooltipHandlers({
    showTooltip: state.showTooltip,
    setShowTooltip: state.setShowTooltip,
    setShowModal: state.setShowModal,
    setIsFullscreen: state.setIsFullscreen,
    setShowControls: state.setShowControls,
    isFullscreen: state.isFullscreen,
    showControls: state.showControls,
    hideTimeoutRef: state.hideTimeoutRef,
    isHoveringRef: state.isHoveringRef,
    shouldFetchRef: state.shouldFetchRef,
    updatePosition,
    fetchPreview,
    url,
    enableCtrlClick,
    cursorRef
  });

  useEffect(() => {
    state.setMounted(true);
  }, [state]);

  // Clear cache when user logs out or session changes
  useEffect(() => {
    const currentSessionId = session?.user?.id || null;

    // If we had a session before and now we don't (logout)
    // or if the session ID changed (different user)
    if (lastSessionIdRef.current !== currentSessionId) {
      if (lastSessionIdRef.current !== null) {
        // Clear cache on logout/user change
        cache.clearAllCache();
        state.shouldFetchRef.current = true;
        state.setTooltipData(null);
      }
      lastSessionIdRef.current = currentSessionId;
    }
  }, [session?.user?.id, cache]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        state.showTooltip &&
        tooltipContentRef.current &&
        !tooltipContentRef.current.contains(event.target as Node) &&
        tooltipRef.current &&
        !tooltipRef.current.contains(event.target as Node)
      ) {
        state.setShowTooltip(false);
        state.shouldFetchRef.current = true;
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [state.showTooltip, state]);

  useEffect(() => {
    if (state.showTooltip) {
      fetchPreview();
    }
  }, [state.showTooltip, fetchPreview]);

  useEffect(() => {
    if (!state.showTooltip) {
      setPositioned(false);
      return undefined;
    }

    let frames = 0;
    let rafId = 0;
    const measure = () => {
      frames += 1;
      if (updatePosition()) {
        setPositioned(true);
        return;
      }
      if (frames >= 8) {
        return;
      }
      rafId = window.requestAnimationFrame(measure);
    };
    rafId = window.requestAnimationFrame(measure);

    window.addEventListener('scroll', updatePosition);
    window.addEventListener('resize', updatePosition);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', updatePosition);
      window.removeEventListener('resize', updatePosition);
    };
  }, [state.showTooltip, state.tooltipData, state.loading, updatePosition]);

  useEffect(() => {
    if (state.showModal) {
      document.body.classList.add('modal-open');
      state.setShowTooltip(false);
      state.shouldFetchRef.current = true;
    } else {
      document.body.classList.remove('modal-open');
    }

    return () => {
      document.body.classList.remove('modal-open');
    };
  }, [state.showModal, state]);

  const Wrapper = isInsideParagraph ? 'span' : 'div';

  // Handle mobile click behavior on the wrapper
  const handleWrapperClick = (e: React.MouseEvent) => {
    const isMobile = window.matchMedia(
      '(hover: none) and (pointer: coarse)'
    ).matches;

    if (isMobile) {
      // On mobile, prevent any default link behavior from child elements
      e.preventDefault();
      e.stopPropagation();
    }

    // Call the tooltip handler
    handlers.handleClick(e);
  };

  return (
    <>
      <Wrapper
        ref={tooltipRef}
        onMouseEnter={handlers.handleMouseEnter}
        onMouseMove={handlers.handleMouseMove}
        onMouseLeave={handlers.handleMouseLeave}
        onClick={handleWrapperClick}
        className={`${className} ${isInsideParagraph ? 'inline-block' : ''}`}
      >
        {children}
      </Wrapper>
      {state.mounted &&
        state.showTooltip &&
        createPortal(
          <div
            ref={tooltipContentRef}
            className={`link-tooltip ${enableExtendedPreview ? 'large' : ''} ${state.showTooltip && positioned ? 'visible' : ''}`}
            onMouseEnter={handlers.handleTooltipMouseEnter}
            onMouseLeave={handlers.handleTooltipMouseLeave}
            style={{
              position: 'fixed',
              top: position.top,
              left: position.left,
              padding: 'var(--spacing-cozy)',
              zIndex: (() => {
                // Check if we're inside a modal by looking for modal-context ancestor
                const isInModal =
                  tooltipRef.current?.closest('.modal-context') !== null;
                return isInModal ? 10000001 : 10000;
              })()
            }}
            data-testid="link-tooltip"
          >
            {enableCtrlClick && (
              <div className="link-tooltip-ctrl-message">
                Hold Ctrl and click to open in modal
              </div>
            )}
            <TooltipContent
              loading={state.loading}
              error={state.error}
              tooltipData={state.tooltipData}
              enableExtendedPreview={enableExtendedPreview}
              isCached={cache.isCached}
              lastUpdated={cache.lastUpdated}
              url={url}
              onRefresh={handleRefresh}
              onClick={handlers.handleClick}
              cacheStats={cache.getCacheStats()}
              onClearCache={handleClearCache}
            />
          </div>,
          document.body
        )}
      <TooltipModal
        showModal={state.showModal}
        enableCtrlClick={enableCtrlClick}
        isFullscreen={state.isFullscreen}
        showControls={state.showControls}
        url={url}
        modalContentRef={modalContentRef}
        onModalClose={handlers.handleModalClose}
        onModalContentClick={handlers.handleModalContentClick}
        onFullscreenToggle={handlers.handleFullscreenToggle}
        onControlsToggle={handlers.handleControlsToggle}
      />
    </>
  );
};
