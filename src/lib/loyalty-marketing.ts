export const CLUB_WELCOME_SESSION_KEY = "urban-barber-club-welcome-seen-v1";

export function hasSeenClubWelcome(storage: Pick<Storage, "getItem"> | undefined): boolean {
  try {
    return storage?.getItem(CLUB_WELCOME_SESSION_KEY) === "1";
  } catch {
    return false;
  }
}

export function markClubWelcomeSeen(storage: Pick<Storage, "setItem"> | undefined): void {
  try {
    storage?.setItem(CLUB_WELCOME_SESSION_KEY, "1");
  } catch {
    // The welcome modal remains available for the current page when storage is blocked.
  }
}

export function nextMarketingStamp(current: number, total: number): number {
  if (!Number.isFinite(total) || total < 1) return 0;
  if (!Number.isFinite(current) || current < 0) return 1;
  return current >= total ? 1 : Math.min(total, Math.floor(current) + 1);
}
