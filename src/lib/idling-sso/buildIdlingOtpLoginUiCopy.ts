import type { AuthEnSignInPageCopy } from '$i18n-source/auth.en';

export interface IdlingOtpLoginUiCopy {
  emailLabel: string;
  emailPlaceholder: string;
  sendCode: string;
  sending: string;
  verifyLogin: string;
  verifying: string;
  learnMore: string;
  back: string;
  codeExpired: string;
  otpCodeSuffix: string;
}

export function buildIdlingOtpLoginUiCopy(
  copy: AuthEnSignInPageCopy
): IdlingOtpLoginUiCopy {
  return {
    emailLabel: copy.otpEmailLabel,
    emailPlaceholder: copy.otpEmailPlaceholder,
    sendCode: copy.otpSendCode,
    sending: copy.otpSending,
    verifyLogin: copy.otpVerifyLogin,
    verifying: copy.otpVerifying,
    learnMore: copy.otpLearnMore,
    back: copy.otpBack,
    codeExpired: copy.otpCodeExpired,
    otpCodeSuffix: copy.otpCodeLabelSuffix,
  };
}