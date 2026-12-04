import { proxyAuthApiRequest } from '@lib/auth-api/proxyAuthApiRequest';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

type AuthApiRouteContext = {
  params: Promise<{ path?: string[] }>;
};

async function handleAuthApiProxy(request: Request, context: AuthApiRouteContext): Promise<Response> {
  const params = await context.params;
  const pathSegments = params.path ?? [];
  return proxyAuthApiRequest({ request, pathSegments });
}

export const GET = handleAuthApiProxy;
export const POST = handleAuthApiProxy;
export const PUT = handleAuthApiProxy;
export const PATCH = handleAuthApiProxy;
export const DELETE = handleAuthApiProxy;
export const OPTIONS = handleAuthApiProxy;