/** @deprecated Legacy Google/Twitch OAuth — disabled when Idling SSO is enabled */
export type LegacyOAuthSignInProviders = 'twitch' | 'google';

export type SignInProviders = LegacyOAuthSignInProviders | 'idling-sso';
