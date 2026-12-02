import { auth } from '@lib/auth';
import { isIdlingSsoAuthEnabled } from '@lib/auth-api/resolveAuthApiUpstreamUrl';
import { NAV_PATHS } from '@lib/routes';
import { redirect } from 'next/navigation';
import { PageContainer } from 'src/app/components/page-container/PageContainer';
import { SignInProviders } from '../../components/auth-buttons/types';
import { OAuthAccountConflictHandler } from './OAuthAccountConflictHandler';
import { SignInPageClient } from './SignInPageClient';
import './page.css';

interface SignInSearchParams {
  redirect?: string;
  error?: string;
  provider?: string;
  reason?: string;
}

export default async function Page({
  searchParams
}: {
  searchParams: Promise<SignInSearchParams>;
}) {
  const params = await searchParams;
  const session = await auth();
  const providers: SignInProviders[] = isIdlingSsoAuthEnabled()
    ? []
    : ['twitch', 'google'];
  const redirectTo = params.redirect || NAV_PATHS.ROOT;
  const error = params.error;
  const provider = params.provider;

  // Handle OAuth account linking conflicts (legacy OAuth only)
  if (!isIdlingSsoAuthEnabled() && error === 'OAuthAccountNotLinked') {
    return (
      <div className="signin__layout">
        <PageContainer>
          <div className="signin__container">
            <OAuthAccountConflictHandler provider={provider} />
          </div>
        </PageContainer>
      </div>
    );
  }

  if (session && params.redirect) {
    redirect(params.redirect);
  } else if (session && !params.redirect) {
    redirect(NAV_PATHS.ROOT);
  }

  return (
    <div className="signin__layout">
      <PageContainer>
        <SignInPageClient providers={providers} redirectTo={redirectTo} />
      </PageContainer>
    </div>
  );
}
