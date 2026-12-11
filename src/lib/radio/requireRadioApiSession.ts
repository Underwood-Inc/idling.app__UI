import type { NextRequest } from 'next/server';
import {
  requireRadioCustomerSession,
  type RadioCustomerSession,
} from './requireRadioCustomerSession';

export type RadioApiSession = RadioCustomerSession;

/** @deprecated Prefer {@link requireRadioCustomerSession} with the incoming request. */
export async function requireRadioApiSession(request?: NextRequest): Promise<RadioApiSession> {
  return requireRadioCustomerSession(request);
}