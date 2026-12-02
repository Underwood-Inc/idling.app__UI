import { isIdlingSsoAuthEnabled } from '@lib/auth-api/resolveAuthApiUpstreamUrl';
import { auth } from '@lib/auth';
import { NAV_PATHS } from '@lib/routes';
import { redirect } from 'next/navigation';
import { PageContainer } from '../../components/page-container/PageContainer';
import { UnauthenticatedUnlinkForm } from './UnauthenticatedUnlinkForm';
import { UnlinkAccountForm } from './UnlinkAccountForm';
import { UnlinkAccountPageShell } from './UnlinkAccountPageShell';
import './page.css';

interface UnlinkAccountSearchParams {
  provider?: string;
  redirect?: string;
}

export default async function UnlinkAccountPage({
  searchParams,
}: {
  searchParams: Promise<UnlinkAccountSearchParams>;
}) {
  const params = await searchParams;
  const session = await auth();
  const { provider, redirect: redirectTo } = params;

  if (isIdlingSsoAuthEnabled()) {
    redirect(NAV_PATHS.SIGNIN);
  }

  if (!provider) {
    redirect(`${NAV_PATHS.CALLBACK}?error=OAuthAccountNotLinked`);
  }

  if (!session) {
    return (
      <PageContainer>
        <UnlinkAccountPageShell provider={provider}>
          <UnauthenticatedUnlinkForm
            provider={provider}
            redirectTo={redirectTo || NAV_PATHS.ROOT}
          />
        </UnlinkAccountPageShell>
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <UnlinkAccountPageShell provider={provider}>
        <UnlinkAccountForm
          provider={provider}
          redirectTo={redirectTo || NAV_PATHS.ROOT}
          currentUserEmail={session.user.email ?? null}
        />
      </UnlinkAccountPageShell>
    </PageContainer>
  );
}