import { auth } from '@lib/auth';
import { NAV_PATHS } from '@lib/routes';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import Loader from '../../components/loader/Loader';
import { PageContainer } from '../../components/page-container/PageContainer';
import { AuthCallbackContent } from './AuthCallbackContent';
import './callback.css';

interface CallbackSearchParams {
  redirect?: string;
  error?: string;
  provider?: string;
  state?: string;
}

export default async function CallbackPage({
  searchParams,
}: {
  searchParams: Promise<CallbackSearchParams>;
}) {
  const params = await searchParams;
  const session = await auth();

  if (session) {
    const redirectTo = params.redirect || NAV_PATHS.ROOT;
    redirect(redirectTo);
  }

  return (
    <PageContainer>
      <div className="callback__container">
        <Suspense fallback={<Loader />}>
          <AuthCallbackContent searchParams={params} />
        </Suspense>
      </div>
    </PageContainer>
  );
}