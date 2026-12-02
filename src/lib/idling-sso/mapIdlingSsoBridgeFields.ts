import type { IdlingAuthMeResponse } from './types';

export interface MapIdlingSsoBridgeFieldsInput {
  me: IdlingAuthMeResponse;
  email: string;
}

export interface IdlingSsoBridgeFields {
  customerId: string;
  email: string;
  displayName: string | null;
}

export function mapIdlingSsoBridgeFields({
  me,
  email,
}: MapIdlingSsoBridgeFieldsInput): IdlingSsoBridgeFields | null {
  const customerId = me.customerId || me.sub;
  if (!customerId) {
    return null;
  }

  const displayName =
    me.displayName ?? me.name ?? me.preferred_username ?? null;

  return {
    customerId: String(customerId),
    email: email.toLowerCase().trim(),
    displayName,
  };
}