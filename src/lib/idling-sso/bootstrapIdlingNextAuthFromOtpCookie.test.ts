import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { bootstrapIdlingNextAuthFromOtpCookie } from './bootstrapIdlingNextAuthFromOtpCookie';

describe('bootstrapIdlingNextAuthFromOtpCookie', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  test('when /auth/me returns customerId, signIn idling-sso is called without a second OTP', async () => {
    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ customerId: 'cust-9' }),
    } as Response);

    const signIn = vi.fn().mockResolvedValue({});

    const ok = await bootstrapIdlingNextAuthFromOtpCookie({ signIn });

    expect(ok).toBe(true);
    expect(signIn).toHaveBeenCalledWith('idling-sso', {
      redirect: false,
      email: '',
      customerId: 'cust-9',
    });
  });

  test('when /auth/me is 401, bootstrap does not call signIn', async () => {
    vi.mocked(fetch).mockResolvedValueOnce({
      ok: false,
    } as Response);

    const signIn = vi.fn();

    const ok = await bootstrapIdlingNextAuthFromOtpCookie({ signIn });

    expect(ok).toBe(false);
    expect(signIn).not.toHaveBeenCalled();
  });
});