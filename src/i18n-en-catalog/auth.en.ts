export interface AuthEnSignInProviderLabelsCopy {
  google: string;
  twitch: string;
  oauth: string;
}

export interface AuthEnSignInCopy {
  loginWithProviderPrefix: string;
  signOut: string;
  signOutInProgress: string;
  providers: AuthEnSignInProviderLabelsCopy;
}

export interface AuthEnSignInPageCopy {
  headline: string;
  subtitle: string;
  subtitleSso: string;
  otpTitle: string;
  otpSubtitle: string;
  otpEmailLabel: string;
  otpEmailPlaceholder: string;
  otpSendCode: string;
  otpSending: string;
  otpCodeLabelSuffix: string;
  otpVerifyLogin: string;
  otpVerifying: string;
  otpLearnMore: string;
  otpBack: string;
  otpCodeExpired: string;
  ssoBridgeFailed: string;
  closeModalAria: string;
}

export interface AuthEnOAuthConflictCopy {
  title: string;
  messageAlreadyLinked: string;
  messageUsuallyHappens: string;
  whatWouldYouLike: string;
  option1Title: string;
  option1DescriptionSignin: string;
  option1ButtonSignin: string;
  option2Title: string;
  option2Description: string;
  option2Button: string;
  option3Title: string;
  option3Description: string;
  option3Button: string;
  goHome: string;
}

export interface AuthEnCallbackOAuthConflictCopy {
  option1Title: string;
  option1Description: string;
  option1Button: string;
}

export interface AuthEnCallbackCopy {
  accountAlreadyLinkedTitle: string;
  oauthConflict: AuthEnCallbackOAuthConflictCopy;
  signInDifferentAccount: string;
  authErrorTitle: string;
  completingSignIn: string;
  completingSignInWithProvider: string;
  completingSignInWithNamedProvider: string;
  waitMessage: string;
  redirectingShortly: string;
  tryAgain: string;
  goHome: string;
  errors: {
    oauthSignin: string;
    oauthCallback: string;
    oauthCreateAccount: string;
    emailCreateAccount: string;
    callback: string;
    emailSignin: string;
    credentialsSignin: string;
    sessionRequired: string;
    unexpected: string;
  };
}

export interface AuthEnUnlinkRevocationStepsCopy {
  '0': string;
  '1': string;
  '2': string;
  '3': string;
  '4': string;
}

export const AUTH_UNLINK_REVOCATION_STEP_KEYS = [
  '0',
  '1',
  '2',
  '3',
  '4',
] as const;

export interface AuthEnUnlinkRevocationProviderCopy {
  title: string;
  steps: AuthEnUnlinkRevocationStepsCopy;
  link: string | null;
}

export interface AuthEnUnlinkRevocationCopy {
  google: AuthEnUnlinkRevocationProviderCopy;
  twitch: AuthEnUnlinkRevocationProviderCopy;
  default: AuthEnUnlinkRevocationProviderCopy;
}

export interface AuthEnUnlinkFormCopy {
  instructionsIntroAuthenticated: string;
  instructionsIntroUnauthenticated: string;
  openProviderSettings: string;
  backToPreviousStep: string;
  signingOut: string;
  signOutAndSignInWithProvider: string;
  currentSituationTitle: string;
  signedInAsPrefix: string;
  providerLinkedElsewhere: string;
  unlinkSuccess: string;
  nextRevokeProviderAccess: string;
  step1Title: string;
  step1Body: string;
  unlinking: string;
  unlinkProviderAccount: string;
  step2Title: string;
  step2Body: string;
  showProviderInstructions: string;
  needHelpTitle: string;
  needHelpBody: string;
  contactSupport: string;
  failedRedirectSignIn: string;
  failedUnlinkAccount: string;
  unexpectedError: string;
  unauthenticatedTitle: string;
  unauthenticatedBody: string;
  unauthenticatedTryingSignIn: string;
  unauthenticatedRevokeFirst: string;
  unauthenticatedStep1Title: string;
  unauthenticatedStep1Body: string;
  unauthenticatedStep2Title: string;
  unauthenticatedStep2Body: string;
  unauthenticatedNeedHelpBody: string;
  signInWithProvider: string;
  redirecting: string;
}

export interface AuthEnUnlinkHowItWorksStepsCopy {
  '0': string;
  '1': string;
  '2': string;
  '3': string;
}

export interface AuthEnUnlinkImportantNotesCopy {
  '0': string;
  '1': string;
  '2': string;
  '3': string;
}

export interface AuthEnUnlinkCopy {
  title: string;
  subtitle: string;
  aboutTitle: string;
  aboutBody: string;
  howItWorksTitle: string;
  howItWorksSteps: AuthEnUnlinkHowItWorksStepsCopy;
  importantNotesTitle: string;
  importantNotes: AuthEnUnlinkImportantNotesCopy;
  cancel: string;
  needHelp: string;
  form: AuthEnUnlinkFormCopy;
  revocation: AuthEnUnlinkRevocationCopy;
}

export interface AuthEnCopy {
  signInNav: string;
  signInPage: AuthEnSignInPageCopy;
  signIn: AuthEnSignInCopy;
  oauthConflict: AuthEnOAuthConflictCopy;
  callback: AuthEnCallbackCopy;
  unlink: AuthEnUnlinkCopy;
}

export const AUTH_EN = {
  signInNav: 'Sign In',
  signInPage: {
    headline: 'Welcome to Idling App',
    subtitle: 'Choose your preferred sign-in method to continue',
    subtitleSso:
      'Sign in with your Idling account — we send a one-time code to your email.',
    otpTitle: 'Idling App',
    otpSubtitle: 'Enter your email to receive a verification code',
    otpEmailLabel: 'Email Address',
    otpEmailPlaceholder: 'your@email.com',
    otpSendCode: 'Send verification code',
    otpSending: 'Sending...',
    otpCodeLabelSuffix: ' verification code',
    otpVerifyLogin: 'Verify and sign in',
    otpVerifying: 'Verifying...',
    otpLearnMore: 'Learn more about this authentication method',
    otpBack: 'Back',
    otpCodeExpired: 'Code expired. Request a new one.',
    ssoBridgeFailed:
      'Your Idling sign-in worked, but we could not start an app session. Please try again.',
    closeModalAria: 'Close sign-in dialog',
  },
  signIn: {
    loginWithProviderPrefix: 'Login with',
    signOut: 'Sign Out',
    signOutInProgress: 'Signing out…',
    providers: {
      google: 'Google',
      twitch: 'Twitch',
      oauth: 'OAuth',
    },
  },
  oauthConflict: {
    title: 'Account Already Linked',
    messageAlreadyLinked:
      "The {provider} account you're trying to sign in with is already linked to another user account.",
    messageUsuallyHappens:
      "This usually happens when you've previously signed in with a different email address or account.",
    whatWouldYouLike: 'What would you like to do?',
    option1Title: 'Option 1: Sign in with a different account',
    option1DescriptionSignin:
      "Sign out and sign in with a different account that doesn't have this {provider} account linked.",
    option1ButtonSignin: 'Sign out & sign in with different account',
    option2Title: 'Option 2: Unlink and relink this account',
    option2Description:
      'We can help you unlink this {provider} account from the other user and link it to your current account.',
    option2Button: 'Unlink and relink account',
    option3Title: 'Option 3: Contact support',
    option3Description:
      'If you need help resolving this issue, our support team can assist you.',
    option3Button: 'Contact Support',
    goHome: 'Go Home',
  },
  callback: {
    accountAlreadyLinkedTitle: 'Account Already Linked',
    oauthConflict: {
      option1Title: 'Option 1: Sign in with your existing account',
      option1Description: 'If you remember your other account, sign in with that instead.',
      option1Button: 'Sign in with different account',
    },
    signInDifferentAccount: 'Sign in with different account',
    authErrorTitle: 'Authentication Error',
    completingSignIn: 'Completing sign-in...',
    completingSignInWithProvider: 'Signing in with',
    completingSignInWithNamedProvider: 'Signing in with {provider}...',
    waitMessage: 'Please wait while we finish setting up your account.',
    redirectingShortly: 'Redirecting you shortly...',
    tryAgain: 'Try Again',
    goHome: 'Go Home',
    errors: {
      oauthSignin: 'There was an error with the OAuth sign-in process.',
      oauthCallback: 'There was an error during the OAuth callback.',
      oauthCreateAccount: 'Could not create OAuth account.',
      emailCreateAccount: 'Could not create email account.',
      callback: 'There was an error in the callback handler.',
      emailSignin: 'Check your email for the sign-in link.',
      credentialsSignin: 'Invalid credentials provided.',
      sessionRequired: 'Please sign in to access this page.',
      unexpected: 'An unexpected authentication error occurred.',
    },
  },
  unlink: {
    title: 'Unlink OAuth Account',
    subtitle: 'Resolve account linking conflicts',
    aboutTitle: 'About Account Linking Conflicts',
    aboutBody:
      "When you try to sign in with an OAuth provider (like Google or Twitch) that's already linked to another account, we need to resolve this conflict.",
    howItWorksTitle: 'How this works:',
    howItWorksSteps: {
      '0': "We'll find the account that currently has this {provider} account linked",
      '1': "We'll unlink it from that account",
      '2': 'You can then link it to your current account',
      '3': "This process is safe and won't delete any data",
    },
    importantNotesTitle: 'Important Notes:',
    importantNotes: {
      '0': 'This will only unlink the OAuth provider, not delete any user accounts',
      '1': 'Your account data and subscription state will be preserved',
      '2': "You'll need to sign in with the other account to complete the process",
      '3': "If you don't have access to the other account, contact support",
    },
    cancel: 'Cancel',
    needHelp: 'Need Help?',
    form: {
      instructionsIntroAuthenticated:
        "To completely resolve this issue, you need to revoke access on {provider}'s side as well. Follow these steps:",
      instructionsIntroUnauthenticated:
        "To resolve this OAuth account conflict, you need to revoke access on {provider}'s side. Follow these steps:",
      openProviderSettings: 'Open {provider} Settings',
      backToPreviousStep: 'Back to Previous Step',
      signingOut: 'Signing out...',
      signOutAndSignInWithProvider: 'Sign out & sign in with {provider}',
      currentSituationTitle: 'Current Situation',
      signedInAsPrefix: "You're currently signed in as:",
      providerLinkedElsewhere:
        'The {provider} account you want to link is currently connected to a different user account.',
      unlinkSuccess:
        'Account unlinked from our database successfully! The {provider} account has been removed from the other user.',
      nextRevokeProviderAccess: 'Next: Revoke Provider Access',
      step1Title: 'Step 1: Unlink from our database',
      step1Body:
        'This will remove the {provider} account from the other user in our database, making it available for linking to your account.',
      unlinking: 'Unlinking...',
      unlinkProviderAccount: 'Unlink {provider} account',
      step2Title: "Step 2: Revoke access on {provider}'s side",
      step2Body:
        "You'll also need to revoke access on {provider}'s side to completely resolve the conflict.",
      showProviderInstructions: 'Show {provider} Instructions',
      needHelpTitle: 'Need help?',
      needHelpBody:
        "If you don't have access to the other account or need assistance, please contact our support team.",
      contactSupport: 'Contact Support',
      failedRedirectSignIn: 'Failed to redirect to sign in',
      failedUnlinkAccount: 'Failed to unlink account',
      unexpectedError: 'An unexpected error occurred',
      unauthenticatedTitle: 'Sign in required',
      unauthenticatedBody:
        'You need to sign in with the account that has the {provider} provider linked to complete the unlink process.',
      unauthenticatedTryingSignIn:
        "You're trying to sign in with {provider}, but that account is already linked to another user.",
      unauthenticatedRevokeFirst:
        "To resolve this, you need to revoke access on {provider}'s side first.",
      unauthenticatedStep1Title: "Step 1: Revoke access on {provider}'s side",
      unauthenticatedStep1Body:
        'You need to revoke access for "Idling App" in your {provider} account settings. This will allow you to sign in with this {provider} account.',
      unauthenticatedStep2Title: 'Step 2: Sign in with {provider}',
      unauthenticatedStep2Body:
        "After revoking access on {provider}'s side, you can sign in with {provider} again.",
      unauthenticatedNeedHelpBody:
        "If you don't have access to the {provider} account or need assistance, please contact our support team.",
      signInWithProvider: 'Sign in with {provider}',
      redirecting: 'Redirecting...',
    },
    revocation: {
      google: {
        title: 'Revoke Google Access',
        steps: {
          '0': 'Go to your Google Account settings',
          '1': 'Visit: https://myaccount.google.com/permissions',
          '2': 'Find "Idling App" in the list of connected apps',
          '3': 'Click on it and select "Remove Access"',
          '4': 'Confirm the removal',
        },
        link: 'https://myaccount.google.com/permissions',
      },
      twitch: {
        title: 'Revoke Twitch Access',
        steps: {
          '0': 'Go to your Twitch Account settings',
          '1': 'Visit: https://www.twitch.tv/settings/connections',
          '2': 'Find "Idling App" in the list of connected apps',
          '3': 'Click "Disconnect" next to it',
          '4': 'Confirm the disconnection',
        },
        link: 'https://www.twitch.tv/settings/connections',
      },
      default: {
        title: 'Revoke OAuth Access',
        steps: {
          '0': 'Go to your account settings for this provider',
          '1': 'Find the list of connected applications',
          '2': 'Look for "Idling App" or similar',
          '3': 'Remove or revoke access for this app',
          '4': 'Confirm the removal',
        },
        link: '',
      },
    },
  },
} satisfies AuthEnCopy;