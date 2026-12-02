/**
 * Maps {@link ConnectivityEngine} snapshots to vendored toasts.
 *
 * Deduped keys; lost-network toast waits {@link OCE_OUTAGE_TOAST_DEBOUNCE_MS};
 * manual dismiss while unavailable; auto dismiss on recovery after that toast.
 * Mounted from {@link OceProvider} — do not instantiate per route.
 */

import { toast } from '@lib/toast';
import type { ConnectivityEngine } from './connectivity/ConnectivityEngine';
import type { ConnectivitySnapshot } from './connectivity/types';

const OCE_NETWORK_TOAST_KEY = 'oce-network-unavailable';
const OCE_RECOVERED_TOAST_KEY = 'oce-network-recovered';

/**
 * How long `unavailable` must stay true before the lost-network toast.
 * A shorter blip never reaches the screen, so a flicker does not cry wolf.
 */
export const OCE_OUTAGE_TOAST_DEBOUNCE_MS = 3_000;

/** Subscribes to engine snapshot transitions and drives toast UI. */
export class OceConnectivityToastBinder {
  private previousUnavailable: boolean;
  private outageToastTimer: ReturnType<typeof setTimeout> | null = null;
  /** True only after the lost-network toast has actually been shown. */
  private outageAnnounced = false;

  /**
   * @param engine - Same instance as {@link OCE.engine}.
   */
  constructor(private readonly engine: ConnectivityEngine) {
    this.previousUnavailable = engine.getSnapshot().unavailable;
  }

  /**
   * Sync immediately, then on every engine publish.
   * @returns Unsubscribe (pass to `useEffect` cleanup).
   */
  bind(): () => void {
    this.sync();
    const unsubscribe = this.engine.subscribe(() => this.sync());
    return () => {
      this.clearOutageToastTimer();
      unsubscribe();
    };
  }

  private sync(): void {
    const snapshot = this.engine.getSnapshot();
    const wasUnavailable = this.previousUnavailable;
    this.applySnapshot(snapshot, wasUnavailable);
    this.previousUnavailable = snapshot.unavailable;
  }

  private clearOutageToastTimer(): void {
    if (this.outageToastTimer) {
      clearTimeout(this.outageToastTimer);
      this.outageToastTimer = null;
    }
  }

  private showOutageToast(snapshot: ConnectivitySnapshot): void {
    toast.warning('Network trouble', {
      description: this.describeUnavailable(snapshot),
      dismissMode: 'manual',
      dedupeKey: OCE_NETWORK_TOAST_KEY,
    });
  }

  private describeUnavailable(snapshot: ConnectivitySnapshot): string {
    if (snapshot.healthContractFailed) {
      return 'The app is having trouble verifying connectivity. You can still try your action.';
    }
    return 'We are having trouble reaching the network. You can still try your action.';
  }

  private applySnapshot(
    snapshot: ConnectivitySnapshot,
    wasUnavailable: boolean
  ): void {
    if (snapshot.unavailable) {
      if (this.outageAnnounced) {
        this.showOutageToast(snapshot);
        return;
      }
      if (this.outageToastTimer) {
        return;
      }
      this.outageToastTimer = setTimeout(() => {
        this.outageToastTimer = null;
        const current = this.engine.getSnapshot();
        if (!current.unavailable) {
          return;
        }
        this.outageAnnounced = true;
        this.showOutageToast(current);
      }, OCE_OUTAGE_TOAST_DEBOUNCE_MS);
      return;
    }

    this.clearOutageToastTimer();
    if (wasUnavailable && this.outageAnnounced) {
      this.outageAnnounced = false;
      toast.dismissByKey(OCE_NETWORK_TOAST_KEY);
      toast.success('Back online', {
        description: 'Network responses look healthy again.',
        dismissMode: 'auto',
        durationMs: 4_000,
        dedupeKey: OCE_RECOVERED_TOAST_KEY,
      });
      return;
    }
    this.outageAnnounced = false;
  }
}