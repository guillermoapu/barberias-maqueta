export const DEFAULT_STAMP_COUNT = 10;
export const DEMO_STORAGE_KEY = "urban-barber-loyalty-demo-v1";
export const DEMO_SCHEMA_VERSION = 1;

export type LoyaltyState = {
  version: typeof DEMO_SCHEMA_VERSION;
  stamps: number;
  redeemed: boolean;
  memberName: string;
};

export function createLoyaltyState(stamps = 0, memberName = "Mateo R."): LoyaltyState {
  return { version: DEMO_SCHEMA_VERSION, stamps: clampStamps(stamps), redeemed: false, memberName };
}

export function clampStamps(stamps: number, total = DEFAULT_STAMP_COUNT): number {
  if (!Number.isFinite(stamps) || !Number.isFinite(total) || total < 1) return 0;
  return Math.max(0, Math.min(Math.trunc(stamps), Math.max(1, Math.trunc(total))));
}

export function addStamp(state: LoyaltyState, total = DEFAULT_STAMP_COUNT): LoyaltyState {
  if (state.redeemed || state.stamps >= total) return state;
  return { ...state, stamps: clampStamps(state.stamps + 1, total) };
}

export function canRedeem(state: LoyaltyState, total = DEFAULT_STAMP_COUNT): boolean {
  return state.stamps >= total && !state.redeemed;
}

export function redeemReward(state: LoyaltyState, total = DEFAULT_STAMP_COUNT): LoyaltyState {
  return canRedeem(state, total) ? { ...state, redeemed: true } : state;
}

export function resetLoyalty(memberName = "Mateo R."): LoyaltyState {
  return createLoyaltyState(0, memberName);
}

export function parseLoyaltyState(raw: string | null, total = DEFAULT_STAMP_COUNT, fallbackName = "Mateo R."): LoyaltyState {
  if (!raw) return createLoyaltyState(0, fallbackName);
  try {
    const value: unknown = JSON.parse(raw);
    if (!value || typeof value !== "object") return createLoyaltyState(0, fallbackName);
    const candidate = value as Partial<LoyaltyState>;
    if (candidate.version !== DEMO_SCHEMA_VERSION || typeof candidate.stamps !== "number" || typeof candidate.redeemed !== "boolean") {
      return createLoyaltyState(0, fallbackName);
    }
    const safeTotal = Math.max(1, Math.trunc(total));
    if (!Number.isFinite(total) || total < 1 || candidate.stamps > safeTotal) return createLoyaltyState(0, fallbackName);
    const stamps = clampStamps(candidate.stamps, safeTotal);
    return {
      version: DEMO_SCHEMA_VERSION,
      stamps,
      redeemed: candidate.redeemed && stamps >= total,
      memberName: typeof candidate.memberName === "string" && candidate.memberName.trim() ? candidate.memberName.slice(0, 48) : fallbackName,
    };
  } catch {
    return createLoyaltyState(0, fallbackName);
  }
}

export function progressMilestone(stamps: number, total = DEFAULT_STAMP_COUNT): number | null {
  const safe = clampStamps(stamps, total);
  return [5, total].includes(safe) ? safe : null;
}

export function storageKeyFor(businessName: string): string {
  return `${DEMO_STORAGE_KEY}:${businessName.toLocaleLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
}
