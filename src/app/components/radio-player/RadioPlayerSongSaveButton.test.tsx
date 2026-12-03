import { fireEvent, render, screen } from '@testing-library/react';
import { RADIO_EN } from '$i18n-source/radio.en';
import { RadioPlayerSongSaveButton } from './RadioPlayerSongSaveButton';

describe('RadioPlayerSongSaveButton', () => {
  /**
   * @description Guests should open in-app sign-in instead of leaving the radio PWA.
   */
  test('[FR-AUTH-003] when the visitor is signed out, tapping bookmark requests sign-in', () => {
    const onSignInRequired = vi.fn();
    render(
      <RadioPlayerSongSaveButton
        signedIn={false}
        saved={false}
        onToggle={() => undefined}
        onSignInRequired={onSignInRequired}
      />
    );

    const button = screen.getByTestId('radio-save-song');
    expect(button).not.toBeDisabled();
    expect(button).toHaveAttribute('aria-label', RADIO_EN.aria.signInToFavoriteSongs);
    fireEvent.click(button);
    expect(onSignInRequired).toHaveBeenCalledOnce();
    expect(screen.getByTestId('radio-save-song-tip')).toHaveAttribute(
      'title',
      RADIO_EN.aria.signInToFavoriteSongs
    );
  });

  test('when the visitor is signed in, the bookmark can save the song', () => {
    const onToggle = vi.fn();
    render(<RadioPlayerSongSaveButton signedIn saved={false} onToggle={onToggle} />);

    fireEvent.click(screen.getByTestId('radio-save-song'));
    expect(onToggle).toHaveBeenCalledOnce();
    expect(screen.getByTestId('radio-save-song')).toHaveAttribute('aria-label', RADIO_EN.aria.saveSong);
  });
});
