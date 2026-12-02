import { AUTH_EN } from '$i18n-source/auth.en';
import { describe, expect, test } from 'vitest';
import { buildIdlingOtpLoginUiCopy } from './buildIdlingOtpLoginUiCopy';

describe('buildIdlingOtpLoginUiCopy', () => {
  test('maps auth.signInPage OTP strings to vendored copy prop', () => {
    const ui = buildIdlingOtpLoginUiCopy(AUTH_EN.signInPage);
    expect(ui.emailLabel).toBe(AUTH_EN.signInPage.otpEmailLabel);
    expect(ui.sendCode).toBe(AUTH_EN.signInPage.otpSendCode);
    expect(ui.otpCodeSuffix).toBe(AUTH_EN.signInPage.otpCodeLabelSuffix);
  });
});