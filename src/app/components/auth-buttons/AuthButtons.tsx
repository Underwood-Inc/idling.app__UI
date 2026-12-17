import { AUTH_BUTTON_SELECTORS } from 'src/lib/test-selectors/components/auth-buttons.selectors';
import { signOutAction } from './actions';
import './AuthButtons.css';

export function SignOut({
  'data-testid': dataTestId
}: {
  'data-testid'?: string;
} = {}) {
  return (
    <form action={signOutAction}>
      <button
        type="submit"
        className="auth-button"
        data-testid={dataTestId || AUTH_BUTTON_SELECTORS.SIGN_OUT}
      >
        Sign Out
      </button>
    </form>
  );
}