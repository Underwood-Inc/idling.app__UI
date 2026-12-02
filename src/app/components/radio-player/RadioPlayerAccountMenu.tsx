'use client';

import { ClientSignOut } from '../auth-buttons/ClientAuthButtons';
import { isIdlingSsoClientEnabled } from '@lib/idling-sso/isIdlingSsoClientEnabled';
import { AuthAvatar } from '../auth-avatar/AuthAvatar';
import { InstantLink } from '../ui/InstantLink';
import { NAV_PATHS } from '@lib/routes';
import { SiteIcon } from '@molecules/lucide/SiteIcon';
import { useSession } from 'next-auth/react';
import { useCallback, useEffect, useId, useRef, useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import {
  domRectToAccountMenuRect,
  resolveRadioPlayerAccountMenuPosition,
  type RadioPlayerAccountMenuPlacement,
} from './radioPlayerAccountMenuPosition';
import { resolveRadioPlayerAccountMenuPortalRoot } from './radioPlayerAccountMenuPortal';
import styles from './RadioPlayerAccountMenu.module.css';
import { useAuthCopy } from '../auth/useAuthCopy';
import { resolveAuthProviderLabel } from '@molecules/i18n/resolveAuthProviderLabel';
import { useRadioCopy } from './useRadioCopy';

export interface RadioPlayerAccountMenuProps {
  onOpenSavedSongs: () => void;
  onOpenSettings: () => void;
}

interface RadioPlayerAccountMenuPanelStyle extends CSSProperties {
  top?: number;
  left?: number;
}

export function RadioPlayerAccountMenu({
  onOpenSavedSongs,
  onOpenSettings,
}: RadioPlayerAccountMenuProps) {
  const { account, aria } = useRadioCopy();
  const auth = useAuthCopy();
  const { data: session, status } = useSession();
  const [open, setOpen] = useState(false);
  const [portalReady, setPortalReady] = useState(false);
  const [positioned, setPositioned] = useState(false);
  const [position, setPosition] = useState({ top: 0, left: 0 });
  const [placement, setPlacement] = useState<RadioPlayerAccountMenuPlacement>('above');
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const menuId = useId();
  const signedIn = status === 'authenticated' && Boolean(session?.user);

  const profileUrl = session?.user?.id
    ? `/profile/${session.user.id}`
    : '/profile/unknown';

  const close = useCallback(() => {
    setOpen(false);
  }, []);

  useEffect(() => {
    setPortalReady(true);
  }, []);

  const updatePosition = useCallback(() => {
    const trigger = triggerRef.current;
    const panel = panelRef.current;
    if (!trigger || !panel) {
      return;
    }

    const viewport = { width: window.innerWidth, height: window.innerHeight };
    const resolved = resolveRadioPlayerAccountMenuPosition({
      trigger: domRectToAccountMenuRect(trigger.getBoundingClientRect()),
      panel: domRectToAccountMenuRect(panel.getBoundingClientRect()),
      viewport,
    });

    setPosition({ top: resolved.top, left: resolved.left });
    setPlacement(resolved.placement);
    setPositioned(true);
  }, []);

  useEffect(() => {
    if (!open) {
      setPositioned(false);
      return undefined;
    }

    const frame = window.requestAnimationFrame(() => {
      updatePosition();
      window.requestAnimationFrame(updatePosition);
    });

    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);

    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
    };
  }, [open, signedIn, updatePosition]);

  useEffect(() => {
    if (!open) {
      return undefined;
    }

    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (
        triggerRef.current?.contains(target) ||
        panelRef.current?.contains(target)
      ) {
        return;
      }
      close();
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        close();
      }
    };

    document.addEventListener('keydown', onKeyDown);

    let removePointerDown: (() => void) | null = null;
    const frame = window.requestAnimationFrame(() => {
      document.addEventListener('pointerdown', onPointerDown);
      removePointerDown = () => {
        document.removeEventListener('pointerdown', onPointerDown);
      };
    });

    return () => {
      window.cancelAnimationFrame(frame);
      removePointerDown?.();
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [close, open]);

  const handleSavedSongs = () => {
    close();
    onOpenSavedSongs();
  };

  const handleOpenSettings = () => {
    close();
    onOpenSettings();
  };

  const panelStyle: RadioPlayerAccountMenuPanelStyle = {
    top: position.top,
    left: position.left,
  };

  const portalRoot = portalReady ? resolveRadioPlayerAccountMenuPortalRoot() : null;

  const menuPanel = open ? (
    <div
      ref={panelRef}
      id={menuId}
      className={styles.panelWrap}
      role="presentation"
      data-placement={placement}
      data-positioned={positioned ? 'true' : 'false'}
      style={panelStyle}
    >
      <div
        className={styles.panel}
        role="menu"
        aria-label={account.menu}
        data-testid="radio-account-menu-panel"
      >
        {signedIn ? null : (
          <>
            <p className={styles.hint}>{account.signInHint}</p>
            {isIdlingSsoClientEnabled() ? (
              <InstantLink
                href={NAV_PATHS.SIGNIN}
                className={styles.menuItem}
                role="menuitem"
                onClick={close}
                data-testid="radio-account-sign-in"
              >
                <SiteIcon id="user" sizeRem={0.85} title="" />
                {account.signInLink}
              </InstantLink>
            ) : (
              <>
                <InstantLink
                  href={`${NAV_PATHS.SIGNIN}?provider=google`}
                  className={styles.menuItem}
                  role="menuitem"
                  onClick={close}
                >
                  {resolveAuthProviderLabel(auth.signIn.providers, 'google')}
                </InstantLink>
                <InstantLink
                  href={`${NAV_PATHS.SIGNIN}?provider=twitch`}
                  className={styles.menuItem}
                  role="menuitem"
                  onClick={close}
                >
                  {resolveAuthProviderLabel(auth.signIn.providers, 'twitch')}
                </InstantLink>
              </>
            )}
            <div className={styles.divider} />
          </>
        )}

        <button
          type="button"
          className={`${styles.menuItem} no-glass`}
          role="menuitem"
          onClick={handleSavedSongs}
          data-testid="radio-account-saved-songs"
        >
          <SiteIcon id="library" sizeRem={0.85} title="" />
          {aria.viewSavedSongs}
        </button>

        <button
          type="button"
          className={`${styles.menuItem} no-glass`}
          role="menuitem"
          onClick={handleOpenSettings}
          data-testid="radio-account-player-settings"
        >
          <SiteIcon id="settings" sizeRem={0.85} title="" />
          {aria.playerSettings}
        </button>

        {signedIn ? (
          <>
            <div className={styles.divider} />
            <InstantLink
              href={profileUrl}
              className={styles.menuItem}
              role="menuitem"
              onClick={close}
              data-testid="radio-account-profile"
            >
              <SiteIcon id="user" sizeRem={0.85} title="" />
              {account.profile}
            </InstantLink>

            <div role="menuitem" className={styles.signOutWrap}>
              <ClientSignOut data-testid="radio-account-sign-out" />
            </div>
          </>
        ) : null}
      </div>
    </div>
  ) : null;

  return (
    <div className={styles.accountMenu}>
      <button
        ref={triggerRef}
        type="button"
        className={`${styles.trigger} no-glass`}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        aria-label={account.menu}
        title={account.menu}
        data-testid="radio-account-menu-trigger"
        onClick={() => {
          setOpen((current) => !current);
        }}
      >
        {signedIn ? (
          <AuthAvatar size="xxs" />
        ) : (
          <SiteIcon id="user" sizeRem={0.9} title="" />
        )}
      </button>

      {portalRoot && menuPanel ? createPortal(menuPanel, portalRoot) : null}
    </div>
  );
}