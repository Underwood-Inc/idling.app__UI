import { auth } from '@lib/auth';
import { NAV_PATHS } from '@lib/routes';
import { redirect } from 'next/navigation';
import { PageContainer } from 'src/app/components/page-container/PageContainer';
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
  const redirectTo = params.redirect || NAV_PATHS.ROOT;

  if (session && params.redirect) {
    redirect(params.redirect);
  } else if (session && !params.redirect) {
    redirect(NAV_PATHS.ROOT);
  }

  return (
    <div className="signin__layout">
      <PageContainer>
        <SignInPageClient redirectTo={redirectTo} />
      </PageContainer>
    </div>
  );
}