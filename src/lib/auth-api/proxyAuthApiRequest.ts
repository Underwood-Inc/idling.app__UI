import { proxyRequestWithCredentials } from './credentialProxy';
import { resolveAuthApiUpstreamUrl } from './resolveAuthApiUpstreamUrl';

export interface ProxyAuthApiRequestInput {
  request: Request;
  pathSegments: string[];
}

export async function proxyAuthApiRequest({
  request,
  pathSegments,
}: ProxyAuthApiRequestInput): Promise<Response> {
  const path = pathSegments.filter(Boolean).join('/');
  const upstream = resolveAuthApiUpstreamUrl();
  const search = new URL(request.url).search;
  const targetUrl = path ? `${upstream}/${path}${search}` : `${upstream}${search}`;

  return proxyRequestWithCredentials(request, targetUrl, { forwardSetCookie: true });
}