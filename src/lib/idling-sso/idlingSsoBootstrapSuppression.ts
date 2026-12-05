/**
 * Prevents OTP-cookie → NextAuth bootstrap immediately after an intentional sign-out.
 * (Same-tab: module flag; survives storage wipes during secure logout.)
 */

let suppressBootstrap = false;

export function beginIdlingSsoLogoutSuppression(): void {
  suppressBootstrap = true;
}

export function endIdlingSsoLogoutSuppression(): void {
  suppressBootstrap = false;
}

export function shouldSuppressIdlingSsoBootstrap(): boolean {
  return suppressBootstrap;
}