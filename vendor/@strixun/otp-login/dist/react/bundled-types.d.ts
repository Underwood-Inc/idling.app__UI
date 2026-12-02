/**
 * Types mirrored from packages/otp-login (vendored; core is bundled inside otp-login.js).
 */

export interface LoginSuccessData {
  customerId: string;
  email: string;
  displayName?: string | null;
  token: string;
  expiresAt?: number;
  data?: unknown;
}

export interface OtpLoginConfig {
  apiUrl: string;
  onSuccess: (data: LoginSuccessData) => void;
  onError?: (error: string) => void;
  endpoints?: {
    requestOtp?: string;
    verifyOtp?: string;
  };
  customHeaders?: Record<string, string>;
}

export interface OtpLoginState {
  step: 'email' | 'otp';
  email: string;
  otp: string;
  loading: boolean;
  error: string | null;
  countdown: number;
  rateLimitResetAt: string | null;
  rateLimitCountdown: number;
}

export interface OtpLoginUiCopy {
  emailLabel?: string;
  emailPlaceholder?: string;
  sendCode?: string;
  sending?: string;
  verifyLogin?: string;
  verifying?: string;
  learnMore?: string;
  back?: string;
  codeExpired?: string;
  otpCodeSuffix?: string;
}

export interface OtpLoginProps {
  apiUrl: string;
  onSuccess: (data: LoginSuccessData) => void;
  onError?: (error: string) => void;
  endpoints?: OtpLoginConfig['endpoints'];
  customHeaders?: OtpLoginConfig['customHeaders'];
  title?: string;
  subtitle?: string;
  showAsModal?: boolean;
  onClose?: () => void;
  fancy?: boolean;
  learnMoreUrl?: string;
  copy?: OtpLoginUiCopy;
}