export interface CommonEnBackButtonCopy {
  defaultLabel: string;
  titleWithPage: string;
  titleGoBack: string;
}

export interface CommonEnActionsCopy {
  save: string;
  saving: string;
  cancel: string;
  loading: string;
  tryAgain: string;
  goHome: string;
  returnHome: string;
  close: string;
  dismiss: string;
  retry: string;
  back: string;
  signIn: string;
  signOut: string;
  expand: string;
  collapse: string;
  next: string;
  previous: string;
  load: string;
  backHome: string;
}

export interface CommonEnLinkPreviewCopy {
  loadingPreview: string;
  noPreviewAvailable: string;
  cachedContent: string;
  lastUpdatedPrefix: string;
  refresh: string;
  clearCache: string;
  clearCacheTitle: string;
  visitLink: string;
}

export interface CommonEnCacheStatusCopy {
  live: string;
  cached: string;
  cachedPrefix: string;
  clickForCacheDetails: string;
  refreshToLatest: string;
  refreshCacheAria: string;
}

export interface CommonEnCopy {
  actions: CommonEnActionsCopy;
  backButton: CommonEnBackButtonCopy;
  linkPreview: CommonEnLinkPreviewCopy;
  cacheStatus: CommonEnCacheStatusCopy;
}

export const COMMON_EN = {
  actions: {
    save: 'Save',
    saving: 'Saving...',
    cancel: 'Cancel',
    loading: 'Loading...',
    tryAgain: 'Try Again',
    goHome: 'Go Home',
    returnHome: 'Return Home',
    close: 'Close',
    dismiss: 'Dismiss',
    retry: 'Retry',
    back: 'Back',
    signIn: 'Sign In',
    signOut: 'Sign Out',
    expand: 'Expand',
    collapse: 'Collapse',
    next: 'Next →',
    previous: '← Previous',
    load: 'Load',
    backHome: '← Back home',
  },
  backButton: {
    defaultLabel: '← Back',
    titleWithPage: 'Back to previous page (page {page})',
    titleGoBack: 'Go back',
  },
  cacheStatus: {
    live: 'Live',
    cached: 'Cached',
    cachedPrefix: 'Cached',
    clickForCacheDetails: 'Click for cache details',
    refreshToLatest: 'Refresh to latest version',
    refreshCacheAria: 'Refresh cache to get latest version',
  },
  linkPreview: {
    loadingPreview: 'Loading preview...',
    noPreviewAvailable: 'No preview available',
    cachedContent: 'Cached content',
    lastUpdatedPrefix: 'Last updated:',
    refresh: 'Refresh',
    clearCache: 'Clear',
    clearCacheTitle: 'Clear all cached tooltips',
    visitLink: 'Visit Link →',
  },
} satisfies CommonEnCopy;