'use client';

import { SiteIcon } from '@molecules/lucide/SiteIcon';
import { useRadioCopy } from './useRadioCopy';
import styles from './RadioPlayerSongControls.module.css';

export interface RadioPlayerSongSaveButtonProps {
  signedIn: boolean;
  saved: boolean;
  onToggle: () => void;
  onSignInRequired?: () => void;
}

export function RadioPlayerSongSaveButton({
  signedIn,
  saved,
  onToggle,
  onSignInRequired,
}: RadioPlayerSongSaveButtonProps) {
  const { aria } = useRadioCopy();
  const label = signedIn
    ? saved
      ? aria.removeSavedSong
      : aria.saveSong
    : aria.signInToFavoriteSongs;

  return (
    <span className={styles.tip} title={label} data-testid="radio-save-song-tip">
      <button
        type="button"
        className={`${styles.songSave} no-glass`}
        aria-pressed={saved}
        aria-label={label}
        title={label}
        data-signed-in={signedIn ? 'true' : 'false'}
        data-testid="radio-save-song"
        onClick={(event) => {
          event.stopPropagation();
          if (!signedIn) {
            onSignInRequired?.();
            return;
          }
          onToggle();
        }}
      >
        <SiteIcon id="bookmark" sizeRem={0.8} title="" />
      </button>
    </span>
  );
}
