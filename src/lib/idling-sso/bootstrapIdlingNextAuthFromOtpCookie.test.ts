import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

const signInMock = vi.fn();
const getSessionMock = vi.fn().mockResolvedValue({});

vi.mock('next-auth/react', () => ({
  signIn: (...args: unknown[]) => signInMock(...args),
  getSession: () => getSessionMock(),
}));

describe('bootstrapIdlingNextAuthFromOtpCookie', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn());
    signInMock.mockReset();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  test('when /auth/me returns customerId, signIn idling-sso is called without a second OTP', async () => {
    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ customerId: 'cust-9' }),
    } as Response);

    signInMock.mockResolvedValue({});

    const { bootstrapIdlingNextAuthFromOtpCookie } = await import(
      './bootstrapIdlingNextAuthFromOtpCookie'
    );

    const ok = await bootstrapIdlingNextAuthFromOtpCookie();

    expect(ok).toBe(true);
    expect(signInMock).toHaveBeenCalledWith('idling-sso', {
      redirect: false,
      email: '',
      customerId: 'cust-9',
    });
  });

  test('when /auth/me is 401 and refresh fails, bootstrap does not call signIn', async () => {
    vi.mocked(fetch)
      .mockResolvedValueOnce({ status: 401, ok: false } as Response)
      .mockResolvedValueOnce({ ok: false, status: 401 } as Response);

    const { bootstrapIdlingNextAuthFromOtpCookie } = await import(
      './bootstrapIdlingNextAuthFromOtpCookie'
    );

    const ok = await bootstrapIdlingNextAuthFromOtpCookie();

    expect(ok).toBe(false);
    expect(signInMock).not.toHaveBeenCalled();
  });

  test('when /auth/me is 401 then refresh succeeds, bootstrap signs in', async () => {
    vi.mocked(fetch)
      .mockResolvedValueOnce({ status: 401, ok: false } as Response)
      .mockResolvedValueOnce({ ok: true } as Response)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ customerId: 'cust-refresh' }),
      } as Response);

    signInMock.mockResolvedValue({});

    const { bootstrapIdlingNextAuthFromOtpCookie } = await import(
      './bootstrapIdlingNextAuthFromOtpCookie'
    );

    const ok = await bootstrapIdlingNextAuthFromOtpCookie();

    expect(ok).toBe(true);
    expect(signInMock).toHaveBeenCalledWith('idling-sso', {
      redirect: false,
      email: '',
      customerId: 'cust-refresh',
    });
  });
});