import { auth } from '@lib/auth';
import type { Session } from 'next-auth';
import { NavAuthReactive } from './NavAuthReactive';

export interface NavAuthProps {
  /** Passed from {@link Nav} to avoid duplicate `auth()` during SSR. */
  session?: Session | null;
}

/**
 * Server auth for nav chrome: `auth()` on each request. Reactive OTP updates
 * are handled by {@link NavAuthReactive} via `useSession` + `initialSession`.
 */
export async function NavAuth({ session: sessionFromNav }: NavAuthProps = {}) {
  const session = sessionFromNav ?? (await auth());
  return <NavAuthReactive initialSession={session} />;
}