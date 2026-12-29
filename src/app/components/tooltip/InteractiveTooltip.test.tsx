import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { InteractiveTooltip } from './InteractiveTooltip';

function mockDesktopMatchMedia() {
  vi.mocked(window.matchMedia).mockImplementation((query) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn()
  }));
}

function mockTooltipRects() {
  HTMLElement.prototype.getBoundingClientRect = function mockGetBoundingClientRect() {
    if (this.getAttribute('data-testid') === 'interactive-tooltip') {
      return {
        x: 0,
        y: 0,
        top: 0,
        left: 0,
        right: 240,
        bottom: 80,
        width: 240,
        height: 80,
        toJSON: () => ({})
      };
    }

    return {
      x: 40,
      y: 700,
      top: 700,
      left: 40,
      right: 64,
      bottom: 724,
      width: 24,
      height: 24,
      toJSON: () => ({})
    };
  };
}

describe('InteractiveTooltip', () => {
  beforeEach(() => {
    mockDesktopMatchMedia();
    mockTooltipRects();
    vi.stubGlobal('innerWidth', 1280);
    vi.stubGlobal('innerHeight', 800);
    vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
      callback(0);
      return 0;
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  test('when a control is hovered, the tooltip sits beside the pointer instead of the top-left corner', async () => {
    render(
      <InteractiveTooltip content="Clear site data" delay={0}>
        <button type="button">Clear</button>
      </InteractiveTooltip>
    );

    fireEvent.mouseEnter(screen.getByRole('button', { name: 'Clear' }), {
      clientX: 80,
      clientY: 700
    });

    await waitFor(() => {
      const tooltip = screen.getByTestId('interactive-tooltip');
      expect(tooltip.style.top).toBe('710px');
      expect(tooltip.style.left).toBe('90px');
    });
  });

  test('when the same control is hovered again, the tooltip uses the new pointer instead of the first visit', async () => {
    render(
      <InteractiveTooltip content="Re-probe cache metadata" delay={0}>
        <button type="button">Refresh</button>
      </InteractiveTooltip>
    );

    const trigger = screen.getByRole('button', { name: 'Refresh' });

    fireEvent.mouseEnter(trigger, { clientX: 80, clientY: 700 });
    await waitFor(() => {
      expect(screen.getByTestId('interactive-tooltip').style.top).toBe('710px');
    });

    fireEvent.mouseLeave(trigger);
    await waitFor(() => {
      expect(screen.queryByTestId('interactive-tooltip')).not.toBeInTheDocument();
    });

    fireEvent.mouseEnter(trigger, { clientX: 400, clientY: 120 });
    fireEvent.mouseMove(trigger, { clientX: 420, clientY: 140 });

    await waitFor(() => {
      const tooltip = screen.getByTestId('interactive-tooltip');
      expect(tooltip.style.top).toBe('150px');
      expect(tooltip.style.left).toBe('430px');
    });
  });
});
