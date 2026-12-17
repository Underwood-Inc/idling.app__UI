import { act, fireEvent, render, screen } from '@testing-library/react';
import { AUTH_BUTTON_SELECTORS } from 'src/lib/test-selectors/components/auth-buttons.selectors';
import { SignOut } from './AuthButtons';
import { signOutAction } from './actions';

vi.mock('./actions', () => ({
  signOutAction: vi.fn()
}));

describe('AuthButtons', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('SignOut component', () => {
    it('renders the sign out button and calls signOutAction when clicked', async () => {
      render(<SignOut />);
      const signOutButton = screen.getByTestId(AUTH_BUTTON_SELECTORS.SIGN_OUT);
      expect(signOutButton).toBeInTheDocument();

      await act(async () => {
        fireEvent.click(signOutButton);
      });
      expect(signOutAction).toHaveBeenCalled();
    });
  });
});