/** @vitest-environment jsdom */
import { OverlayProvider } from '@lib/context/OverlayContext';
import { render, screen } from '@testing-library/react';
import { describe, expect, test, vi } from 'vitest';
import { RadioPwaShellBody } from './RadioPwaShellBody';

vi.mock('../ui/ClientWrappers', () => ({
  OverlayRendererWrapper: () => <div data-testid="overlay-renderer" />,
}));

describe('RadioPwaShellBody', () => {
  test('mounts overlay renderer so PWA sign-in modal can open', () => {
    render(
      <OverlayProvider>
        <RadioPwaShellBody>
          <span>radio surface</span>
        </RadioPwaShellBody>
      </OverlayProvider>
    );

    expect(screen.getByTestId('overlay-renderer')).toBeInTheDocument();
    expect(screen.getByText('radio surface')).toBeInTheDocument();
  });
});
