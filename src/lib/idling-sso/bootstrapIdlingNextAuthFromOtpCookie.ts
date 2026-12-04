import { fetchIdlingAuthMeFromBrowser } from './fetchIdlingAuthMeFromBrowser';

export interface BootstrapIdlingNextAuthFromOtpCookieInput {
  signIn: (
    provider: string,
    options: { redirect: boolean; email: string; customerId: string }
  ) => Promise<{ error?: string | null } | undefined>;
}

/** Bridge an existing *.idling.app OTP cookie into a NextAuth session (no second OTP). */
export async function bootstrapIdlingNextAuthFromOtpCookie({
  signIn,
}: BootstrapIdlingNextAuthFromOtpCookieInput): Promise<boolean> {
  const me = await fetchIdlingAuthMeFromBrowser();
  if (!me) {
    return false;
  }

  const customerId = me.customerId || me.sub;
  if (!customerId) {
    return false;
  }

  const result = await signIn('idling-sso', {
    redirect: false,
    email: '',
    customerId: String(customerId),
  });

  return !result?.error;
}