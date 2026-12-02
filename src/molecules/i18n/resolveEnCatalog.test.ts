import { AUTH_EN } from '$i18n-source/auth.en';
import { RADIO_EN } from '$i18n-source/radio.en';
import { getLL, initIdlingI18nAsync, setIdlingLocale } from '$i18n/idling-i18n';
import { resolveCatalogFromLl } from './resolveEnCatalog';

/**
 * @description typesafe-i18n namespaces are functions; catalog resolution must not fall back to English.
 */
test('when zh locale is active, resolveCatalogFromLl reads namespace functions on ll.radio.bar', async () => {
  await initIdlingI18nAsync('en');
  await setIdlingLocale('zh');

  const copy = resolveCatalogFromLl(RADIO_EN, getLL().radio as Record<string, unknown>);
  expect(copy.bar.pressPlayToStart).toBe(getLL().radio.bar.pressPlayToStart());
  expect(copy.bar.pressPlayToStart).not.toBe(RADIO_EN.bar.pressPlayToStart);
});

test('when zh locale is active, resolveCatalogFromLl reads auth.signInPage OTP strings', async () => {
  await initIdlingI18nAsync('en');
  await setIdlingLocale('zh');

  const copy = resolveCatalogFromLl(AUTH_EN, getLL().auth as Record<string, unknown>);
  expect(copy.signInPage.otpEmailLabel).toBe(getLL().auth.signInPage.otpEmailLabel());
  expect(copy.signInPage.otpSendCode).toBe(getLL().auth.signInPage.otpSendCode());
  expect(copy.signInPage.otpLearnMore).toBe(getLL().auth.signInPage.otpLearnMore());
  expect(copy.signInPage.otpEmailLabel).not.toBe(AUTH_EN.signInPage.otpEmailLabel);
});

test('when radio.account is missing from locale JSON, account strings fall back to the English catalog', async () => {
  await initIdlingI18nAsync('en');
  const radio = getLL().radio as Record<string, unknown>;
  const copy = resolveCatalogFromLl(RADIO_EN, { ...radio, account: undefined });
  expect(copy.account.menu).toBe(RADIO_EN.account.menu);
  expect(copy.account.showBpm).toBe(RADIO_EN.account.showBpm);
});