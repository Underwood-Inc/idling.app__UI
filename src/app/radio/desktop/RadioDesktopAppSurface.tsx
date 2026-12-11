/**
 * Intentionally minimal: playback UI mounts from `SiteChromeProviders`
 * (`RadioPlayerMountWrapper`, visualizer bootstrap). No marketing chrome.
 */
export function RadioDesktopAppSurface() {
  return (
    <section
      data-radio-desktop-app
      aria-label="Idling Radio"
      className="radio-desktop-app-surface"
    />
  );
}