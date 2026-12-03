import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, test, vi } from 'vitest';
import { InstantLink } from './InstantLink';

const navigate = vi.fn();

vi.mock('@lib/hooks/useNavigationLoader', () => ({
  useNavigationLoader: () => ({
    navigate,
    isNavigating: false,
    targetPath: null,
  }),
}));

vi.mock('next/navigation', () => ({
  usePathname: () => '/',
}));

describe('InstantLink navigation', () => {
  test('when onClick calls preventDefault, navigate is not invoked', () => {
    navigate.mockClear();

    render(
      <InstantLink
        href="/auth/signin"
        onClick={(event) => {
          event.preventDefault();
        }}
      >
        Sign in
      </InstantLink>
    );

    fireEvent.click(screen.getByRole('link', { name: 'Sign in' }));

    expect(navigate).not.toHaveBeenCalled();
  });
});