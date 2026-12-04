export interface IdlingAuthMeResponse {
  customerId: string;
  sub?: string;
  displayName?: string | null;
  name?: string | null;
  preferred_username?: string | null;
  isSuperAdmin?: boolean;
}

export interface IdlingSsoCredentialsInput {
  email: string;
  customerId: string;
}

export interface IdlingSsoBridgeUser {
  id: string;
  email: string;
  name: string | null;
  providerAccountId: string;
}

export interface IdlingAuthNextauthBridgeResponse {
  customerId: string;
  email: string;
}

export const IDLING_SSO_PROVIDER_ID = 'idling-sso' as const;