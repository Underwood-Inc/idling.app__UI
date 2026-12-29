import {
  MutableRefObject,
  RefObject,
  useCallback,
  type MouseEvent as ReactMouseEvent
} from 'react';
import type { CursorTooltipAnchor } from '../components/tooltip/resolveCursorTooltipPosition';

interface UseTooltipHandlersProps {
  showTooltip: boolean;
  setShowTooltip: (show: boolean) => void;
  setShowModal: (show: boolean) => void;
  setIsFullscreen: (fullscreen: boolean) => void;
  setShowControls: (show: boolean) => void;
  isFullscreen: boolean;
  showControls: boolean;
  hideTimeoutRef: MutableRefObject<ReturnType<typeof setTimeout> | null>;
  isHoveringRef: MutableRefObject<boolean>;
  shouldFetchRef: MutableRefObject<boolean>;
  updatePosition: () => boolean | void;
  fetchPreview: () => void;
  url: string;
  enableCtrlClick: boolean;
  cursorRef: RefObject<CursorTooltipAnchor | null>;
}

// Utility function to detect mobile devices
const isMobileDevice = () => {
  return window.matchMedia('(hover: none) and (pointer: coarse)').matches;
};

export const useTooltipHandlers = ({
  showTooltip,
  setShowTooltip,
  setShowModal,
  setIsFullscreen,
  setShowControls,
  isFullscreen,
  showControls,
  hideTimeoutRef,
  isHoveringRef,
  shouldFetchRef,
  updatePosition,
  fetchPreview,
  url,
  enableCtrlClick,
  cursorRef
}: UseTooltipHandlersProps) => {
  const rememberCursor = (event: { clientX: number; clientY: number }) => {
    cursorRef.current = { x: event.clientX, y: event.clientY };
  };

  const handleMouseEnter = useCallback(
    (event: { clientX: number; clientY: number }) => {
      rememberCursor(event);

      // Don't trigger hover events on mobile devices
      if (isMobileDevice()) return;

      isHoveringRef.current = true;
      if (hideTimeoutRef.current) {
        clearTimeout(hideTimeoutRef.current);
        hideTimeoutRef.current = null;
      }

      hideTimeoutRef.current = setTimeout(() => {
        setShowTooltip(true);
        window.requestAnimationFrame(() => {
          updatePosition();
        });
        fetchPreview();
      }, 300);
    },
    [
      setShowTooltip,
      updatePosition,
      fetchPreview,
      hideTimeoutRef,
      isHoveringRef,
      cursorRef
    ]
  );

  const handleMouseMove = useCallback(
    (event: { clientX: number; clientY: number }) => {
      rememberCursor(event);
    },
    [cursorRef]
  );

  const handleMouseLeave = useCallback(() => {
    // Don't trigger hover events on mobile devices
    if (isMobileDevice()) return;

    isHoveringRef.current = false;
    if (hideTimeoutRef.current) {
      clearTimeout(hideTimeoutRef.current);
    }
    hideTimeoutRef.current = setTimeout(() => {
      if (!isHoveringRef.current) {
        setShowTooltip(false);
        shouldFetchRef.current = true;
      }
    }, 300);
  }, [setShowTooltip, hideTimeoutRef, isHoveringRef, shouldFetchRef]);

  const handleTooltipMouseEnter = useCallback(() => {
    // Don't trigger hover events on mobile devices
    if (isMobileDevice()) return;

    isHoveringRef.current = true;
    if (hideTimeoutRef.current) {
      clearTimeout(hideTimeoutRef.current);
      hideTimeoutRef.current = null;
    }
  }, [hideTimeoutRef, isHoveringRef]);

  const handleTooltipMouseLeave = useCallback(() => {
    // Don't trigger hover events on mobile devices
    if (isMobileDevice()) return;

    isHoveringRef.current = false;
    handleMouseLeave();
  }, [handleMouseLeave, isHoveringRef]);

  const handleClick = useCallback(
    (e: ReactMouseEvent) => {
      rememberCursor(e);
      const isMobile = isMobileDevice();

      if (isMobile) {
        // On mobile: prevent default link behavior and show tooltip instead
        e.preventDefault();
        e.stopPropagation();

        if (!showTooltip) {
          // Show tooltip
          setShowTooltip(true);
          window.requestAnimationFrame(() => {
            updatePosition();
          });
          fetchPreview();
        } else {
          // Hide tooltip if already showing
          setShowTooltip(false);
          shouldFetchRef.current = true;
        }
        return;
      }

      // Desktop behavior
      if ((e.ctrlKey || e.metaKey) && enableCtrlClick) {
        e.preventDefault();
        setShowTooltip(false);
        setShowModal(true);
      } else {
        // Regular click - open link in new tab
        window.open(url, '_blank', 'noopener,noreferrer');
      }
    },
    [
      url,
      enableCtrlClick,
      setShowTooltip,
      setShowModal,
      showTooltip,
      updatePosition,
      fetchPreview,
      shouldFetchRef,
      cursorRef
    ]
  );

  const handleModalClose = useCallback(
    (e: ReactMouseEvent) => {
      e.preventDefault();
      setShowModal(false);
      document.body.classList.remove('modal-open');
    },
    [setShowModal]
  );

  const handleModalContentClick = useCallback((e: ReactMouseEvent) => {
    e.stopPropagation();
  }, []);

  const handleFullscreenToggle = useCallback(
    (e: ReactMouseEvent) => {
      e.preventDefault();
      setIsFullscreen(!isFullscreen);
    },
    [isFullscreen, setIsFullscreen]
  );

  const handleControlsToggle = useCallback(
    (e: ReactMouseEvent) => {
      e.preventDefault();
      setShowControls(!showControls);
    },
    [showControls, setShowControls]
  );

  return {
    handleMouseEnter,
    handleMouseMove,
    handleMouseLeave,
    handleTooltipMouseEnter,
    handleTooltipMouseLeave,
    handleClick,
    handleModalClose,
    handleModalContentClick,
    handleFullscreenToggle,
    handleControlsToggle
  };
};
