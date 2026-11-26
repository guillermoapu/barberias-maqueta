import { describe, expect, it } from "vitest";
import { addStamp, canRedeem, clampStamps, createLoyaltyState, parseLoyaltyState, progressMilestone, redeemReward, resetLoyalty, storageKeyFor } from "@/lib/loyalty";

describe("Urban Loyalty Club demo state", () => {
  it("starts at zero and accumulates stamps through configured milestones", () => {
    let state = createLoyaltyState();
    expect(state.stamps).toBe(0);
    for (let index = 0; index < 5; index += 1) state = addStamp(state);
    expect(state.stamps).toBe(5);
    expect(progressMilestone(state.stamps)).toBe(5);
    for (let index = 0; index < 4; index += 1) state = addStamp(state);
    expect(state.stamps).toBe(9);
    expect(progressMilestone(state.stamps)).toBeNull();
  });

  it("caps stamps at the configured limit and celebrates the final milestone once", () => {
    let state = createLoyaltyState();
    for (let index = 0; index < 10; index += 1) state = addStamp(state);
    expect(state.stamps).toBe(10);
    expect(progressMilestone(state.stamps)).toBe(10);
    expect(addStamp(state)).toBe(state);
    expect(clampStamps(99)).toBe(10);
  });

  it("prevents early redemption and marks a completed reward once", () => {
    const partial = createLoyaltyState(9);
    expect(canRedeem(partial)).toBe(false);
    expect(redeemReward(partial)).toBe(partial);
    const complete = createLoyaltyState(10);
    expect(canRedeem(complete)).toBe(true);
    const redeemed = redeemReward(complete);
    expect(redeemed.redeemed).toBe(true);
    expect(canRedeem(redeemed)).toBe(false);
    expect(redeemReward(redeemed)).toBe(redeemed);
  });

  it("resets the card and creates a fresh configured member state", () => {
    const fresh = resetLoyalty("Alex");
    expect(fresh).toEqual({ version: 1, stamps: 0, redeemed: false, memberName: "Alex" });
  });

  it("persists valid state and safely resets corrupt or incompatible storage", () => {
    const saved = JSON.stringify({ ...createLoyaltyState(7, "Mateo"), redeemed: false });
    expect(parseLoyaltyState(saved).stamps).toBe(7);
    expect(parseLoyaltyState("not-json").stamps).toBe(0);
    expect(parseLoyaltyState(JSON.stringify({ version: 0, stamps: 9, redeemed: false })).stamps).toBe(0);
    expect(parseLoyaltyState(JSON.stringify({ version: 1, stamps: 10, redeemed: true, memberName: "A" }), 8).redeemed).toBe(false);
    expect(storageKeyFor("Barbería Nueva")).toContain("barber-a-nueva");
  });
});
