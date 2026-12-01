import { describe, expect, it } from "vitest";
import { createAdminSeed } from "@/data/admin/seed";
import { createDemoMember, makeDemoToken, selectDemoMember, validateDemoRegistration } from "@/lib/admin/members";
import { linkReferralService, decideReferral, isReferralEligible, redeemRewardAsAdmin, registerServiceOperation } from "@/lib/admin/operations";
import { canPersistDemoState, parseAdminDemoState } from "@/lib/admin/demo-store";

describe("Urban Loyalty Club demo members", () => {
  const options = { id: "member-NEW01", customerId: "c-NEW01", referralCode: "URB-DEMO-NEW01", date: "2026-12-01" };
  it("generates a token compatible with demo member identifiers and codes", () => {
    expect(makeDemoToken()).toMatch(/^[A-Z0-9]{5}$/);
  });
  it("validates illustrative form fields and creates a zero-stamp local profile", () => {
    const data = createAdminSeed(); const inviter = data.members[0];
    expect(validateDemoRegistration({ displayName: "A", email: "bad" }, data).ok).toBe(false);
    expect(validateDemoRegistration({ displayName: "Alias Demo", email: "bad" }, data).ok).toBe(false);
    expect(validateDemoRegistration({ displayName: "Alias Demo", phone: "123" }, data).ok).toBe(false);
    expect(validateDemoRegistration({ displayName: "  Nuevo   Demo ", email: "new@demo.local", phone: "+51 900 000 000", referralCode: inviter.referralCode }, data).ok).toBe(true);
    const next = createDemoMember(data, { displayName: "Nuevo Demo", email: "new@demo.local", referralCode: inviter.referralCode }, options);
    expect(next.activeMemberId).toBe(options.id);
    expect(next.members.find((item) => item.id === options.id)?.referralCode).toBe(options.referralCode);
    expect(next.loyaltyAccounts.find((item) => item.customerId === options.customerId)?.stamps).toBe(0);
    expect(next.referrals[0]).toMatchObject({ status: "Pendiente", referrerMemberId: inviter.id, referredMemberId: options.id });
    expect(next.loyaltyTransactions).toEqual(data.loyaltyTransactions);
  });

  it("rejects unknown referral codes and selects only existing member profiles", () => {
    const data = createAdminSeed();
    expect(data.referrals.every((referral) => data.members.find((member) => member.customerId === referral.referrerCustomerId)?.referralCode === referral.code)).toBe(true);
    expect(validateDemoRegistration({ displayName: "Demo Person", referralCode: "NO-EXISTE" }, data).ok).toBe(false);
    expect(selectDemoMember(data, "missing")).toBe(data);
    expect(selectDemoMember(data, data.members[0].id).activeMemberId).toBe(data.members[0].id);
  });

  it("migrates valid V2 state and detects blocked local storage", () => {
    const oldState = createAdminSeed(); const versionTwoData = JSON.parse(JSON.stringify(oldState)) as Record<string, unknown>; delete versionTwoData.members; delete versionTwoData.activeMemberId;
    const migrated = parseAdminDemoState(JSON.stringify({ version: 2, data: versionTwoData }));
    expect(migrated.customers).toEqual(oldState.customers);
    expect(migrated.members.length).toBe(oldState.loyaltyAccounts.length);
    expect(migrated.activeMemberId).toBeNull();
    expect(canPersistDemoState({ setItem: () => {}, removeItem: () => {} })).toBe(true);
    expect(canPersistDemoState({ setItem: () => { throw new Error("blocked"); }, removeItem: () => {} })).toBe(false);
  });

  it("keeps new referrals pending until a first paid completed service is attached and approved", () => {
    const data = createAdminSeed(); const inviter = data.members[0];
    const created = createDemoMember(data, { displayName: "Referido Demo", referralCode: inviter.referralCode }, options);
    const unlinked = created.referrals.find((item) => item.referredMemberId === options.id)!;
    expect(unlinked.serviceTransactionId).toBeUndefined();
    const service = registerServiceOperation(created, { id: "NEW-SERVICE", customerId: options.customerId, serviceId: "fade", date: "2026-12-02", serviceCompleted: true, paymentConfirmed: true });
    const linked = linkReferralService(service, unlinked.id, "NEW-SERVICE");
    const referral = linked.referrals.find((item) => item.id === unlinked.id)!;
    expect(isReferralEligible(linked.referrals, referral, linked.revenueTransactions, linked.loyaltyAccounts)).toBe(true);
    const approved = decideReferral(linked, referral.id, "Validado");
    expect(approved.loyaltyAccounts.find((item) => item.customerId === inviter.customerId)?.stamps).toBe(9);
    expect(decideReferral(approved, referral.id, "Validado")).toBe(approved);
    const reward = approved.rewards.find((item) => item.customerId === inviter.customerId && item.status === "Disponible");
    if (reward) expect(redeemRewardAsAdmin(approved, reward.id).rewards.find((item) => item.id === reward.id)?.status).toBe("Canjeada");
  });
});
