import { describe, expect, it } from "vitest";
import { createAdminSeed } from "@/data/admin/seed";
import { CLUB_WELCOME_SESSION_KEY, hasSeenClubWelcome, markClubWelcomeSeen, nextMarketingStamp } from "@/lib/loyalty-marketing";

describe("public Urban Loyalty Club marketing experience", () => {
  it("advances through a capped visual stamp cycle and restarts after the reward", () => {
    expect(nextMarketingStamp(0, 10)).toBe(1);
    expect(nextMarketingStamp(8, 10)).toBe(9);
    expect(nextMarketingStamp(9, 10)).toBe(10);
    expect(nextMarketingStamp(10, 10)).toBe(1);
    expect(nextMarketingStamp(4, 0)).toBe(0);
  });

  it("keeps automatic public progress separate from personal loyalty balances", () => {
    const data = createAdminSeed(); const before = data.loyaltyAccounts.map(({ customerId, stamps }) => ({ customerId, stamps }));
    for (let index = 0; index < 10; index += 1) nextMarketingStamp(index, 10);
    expect(data.loyaltyAccounts.map(({ customerId, stamps }) => ({ customerId, stamps }))).toEqual(before);
  });

  it("shows the welcome once per session after it is marked", () => {
    const values = new Map<string, string>();
    const storage = { getItem: (key: string) => values.get(key) ?? null, setItem: (key: string, value: string) => values.set(key, value) };
    expect(hasSeenClubWelcome(storage)).toBe(false);
    markClubWelcomeSeen(storage);
    expect(values.get(CLUB_WELCOME_SESSION_KEY)).toBe("1");
    expect(hasSeenClubWelcome(storage)).toBe(true);
  });

  it("handles unavailable browser storage without throwing", () => {
    const blockedStorage = { getItem: () => { throw new Error("blocked"); }, setItem: () => { throw new Error("blocked"); } };
    expect(hasSeenClubWelcome(blockedStorage)).toBe(false);
    expect(() => markClubWelcomeSeen(blockedStorage)).not.toThrow();
    expect(hasSeenClubWelcome(undefined)).toBe(false);
  });
});
