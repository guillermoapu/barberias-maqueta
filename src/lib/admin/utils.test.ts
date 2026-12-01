import { describe, expect, it } from "vitest";
import { activityEvents, createAdminSeed, weeklyActivity } from "@/data/admin/seed";
import { services as catalogServices } from "@/data/catalog";
import { filterAppointments, filterCustomers, filterProducts, filterServices, getAdminMetrics, setAppointmentStatus, validateProductForm, validateServiceForm } from "@/lib/admin/utils";
import { addProductSale, confirmServicePayment, decideReferral, getActivitySeries, getFinancialSummary, getFinancialTransactions, getRevenueSeries, isReferralEligible, redeemRewardAsAdmin, registerServiceOperation } from "@/lib/admin/operations";
import { ADMIN_DEMO_SCHEMA_VERSION, ADMIN_DEMO_STORAGE_KEY, parseAdminDemoState, readAdminDemoState, writeAdminDemoState } from "@/lib/admin/demo-store";

describe("admin demo utilities", () => {
  it("seeds display data from the centralized public catalogs", () => {
    const data = createAdminSeed();
    expect(data.services.map(({ id, name, price }) => ({ id, name, price }))).toEqual(expect.arrayContaining(catalogServices.map(({ id, name, price }) => ({ id, name, price }))));
  });

  it("filters resources, customers and appointments", () => {
    const data = createAdminSeed();
    expect(filterServices(data.services, "FADE")).toHaveLength(1);
    expect(filterProducts(data.products, "", "Barba").every((item) => item.category === "Barba")).toBe(true);
    expect(filterCustomers(data.customers, "c-01")).toHaveLength(1);
    expect(filterAppointments(data.appointments, "mateo", "Todos", "alex")).toHaveLength(1);
  });

  it("keeps seeded records and filtered service/product catalogs keyed by unique IDs", () => {
    const data = createAdminSeed(); const hasUniqueIds = (items: { id: string }[]) => new Set(items.map((item) => item.id)).size === items.length;
    expect(hasUniqueIds(data.appointments)).toBe(true);
    expect(hasUniqueIds(data.customers)).toBe(true);
    expect(hasUniqueIds(data.barbers)).toBe(true);
    expect(hasUniqueIds(data.services)).toBe(true);
    expect(hasUniqueIds(data.products)).toBe(true);
    expect(hasUniqueIds(data.rewards)).toBe(true);
    expect(hasUniqueIds(data.revenueTransactions)).toBe(true);
    expect(hasUniqueIds(data.referrals)).toBe(true);
    expect(hasUniqueIds(data.members)).toBe(true);
    expect(hasUniqueIds(activityEvents)).toBe(true);
    expect(hasUniqueIds(weeklyActivity)).toBe(true);
    expect(new Set(data.loyaltyTransactions.map((item) => item.operationId)).size).toBe(data.loyaltyTransactions.length);
    expect(new Set(data.members.map((item) => item.referralCode)).size).toBe(data.members.length);
    expect(filterServices(data.services, "").map((item) => item.id)).toEqual(expect.arrayContaining(data.services.map((item) => item.id)));
    expect(filterProducts(data.products, "").map((item) => item.id)).toEqual(expect.arrayContaining(data.products.map((item) => item.id)));
  });

  it("validates prices, durations and descriptions", () => {
    expect(validateServiceForm({ name: "Fade", category: "Corte", description: "", price: 35, duration: 45 })).toBeNull();
    expect(validateServiceForm({ name: "Fade", category: "Corte", description: "", price: -1, duration: 45 })).not.toBeNull();
    expect(validateServiceForm({ name: "Fade", category: "Corte", description: "", price: 35, duration: 4 })).not.toBeNull();
    expect(validateProductForm({ name: "Cera", category: "Styling", description: "", price: 35 })).toBeNull();
  });

  it("keeps filters and basic catalog validation", () => {
    let data = createAdminSeed();
    data = { ...data, appointments: setAppointmentStatus(data.appointments, "C-2401", "Completada") };
    expect(data.appointments.find((item) => item.id === "C-2401")?.status).toBe("Completada");
    expect(getAdminMetrics(data).appointments).toBe(12);
  });

  it("credits a stamp only for a completed paid service and prevents duplicate operation IDs", () => {
    const seed = createAdminSeed(); const before = seed.loyaltyAccounts.find((item) => item.customerId === "c-01")!.stamps;
    const pending = registerServiceOperation(seed, { id: "TEST-PENDING", customerId: "c-01", serviceId: "fade", date: "2026-12-01", serviceCompleted: false, paymentConfirmed: true });
    expect(pending.loyaltyAccounts.find((item) => item.customerId === "c-01")!.stamps).toBe(before);
    const unpaid = registerServiceOperation(seed, { id: "TEST-UNPAID", customerId: "c-01", serviceId: "fade", date: "2026-12-01", serviceCompleted: true, paymentConfirmed: false });
    expect(unpaid.loyaltyAccounts.find((item) => item.customerId === "c-01")!.stamps).toBe(before);
    const cancelled = registerServiceOperation(seed, { id: "TEST-CANCEL", customerId: "c-11", serviceId: "combo", appointmentId: "C-2410", date: "2026-12-01", serviceCompleted: true, paymentConfirmed: true });
    expect(cancelled.revenueTransactions.some((item) => item.id === "TEST-CANCEL")).toBe(false);
    const paid = registerServiceOperation(seed, { id: "TEST-PAID", customerId: "c-01", serviceId: "fade", date: "2026-12-01", serviceCompleted: true, paymentConfirmed: true });
    expect(paid.loyaltyAccounts.find((item) => item.customerId === "c-01")!.stamps).toBe(before + 1);
    expect(registerServiceOperation(paid, { id: "TEST-PAID", customerId: "c-01", serviceId: "fade", date: "2026-12-01", serviceCompleted: true, paymentConfirmed: true })).toBe(paid);
    expect(paid.revenueTransactions.find((item) => item.id === "TEST-PAID")?.amount).toBe(seed.services.find((item) => item.id === "fade")?.price);
    expect(paid.loyaltyTransactions.filter((item) => item.operationId === "SERVICE-TEST-PAID")).toHaveLength(1);
  });

  it("credits a completed service once when payment is confirmed later", () => {
    const seed = createAdminSeed(); const before = seed.loyaltyAccounts.find((item) => item.customerId === "c-01")!.stamps;
    const completedUnpaid = registerServiceOperation(seed, { id: "LATE-PAYMENT", customerId: "c-01", serviceId: "fade", date: "2026-12-01", serviceCompleted: true, paymentConfirmed: false });
    const confirmed = confirmServicePayment(completedUnpaid, "LATE-PAYMENT", "2026-12-02");
    expect(confirmed.revenueTransactions.find((item) => item.id === "LATE-PAYMENT")?.paymentDate).toBe("2026-12-02");
    expect(confirmed.loyaltyAccounts.find((item) => item.customerId === "c-01")?.stamps).toBe(before + 1);
    expect(confirmServicePayment(confirmed, "LATE-PAYMENT", "2026-12-03")).toBe(confirmed);
  });

  it("validates referrals, rejects self referrals, and grants a single bonus stamp", () => {
    const seed = createAdminSeed(); const referral = seed.referrals.find((item) => item.id === "R-101")!;
    expect(isReferralEligible(seed.referrals, referral, seed.revenueTransactions)).toBe(true);
    const accepted = decideReferral(seed, referral.id, "Validado");
    expect(accepted.referrals.find((item) => item.id === referral.id)?.status).toBe("Validado");
    expect(accepted.loyaltyAccounts.find((item) => item.customerId === referral.referrerCustomerId)!.stamps).toBe(9);
    expect(accepted.loyaltyTransactions.filter((item) => item.operationId === `REFERRAL-${referral.id}`)).toHaveLength(1);
    expect(decideReferral(accepted, referral.id, "Validado")).toBe(accepted);
    const rejected = decideReferral(seed, referral.id, "Rechazado", "Sin verificación");
    expect(rejected.loyaltyTransactions).toHaveLength(seed.loyaltyTransactions.length);
    const selfReferral = seed.referrals.find((item) => item.referrerCustomerId === item.referredCustomerId)!;
    expect(decideReferral(seed, selfReferral.id, "Validado")).toBe(seed);
    const duplicateReferral = { ...referral, id: "R-DUP", status: "Pendiente" as const };
    expect(isReferralEligible([...accepted.referrals, duplicateReferral], duplicateReferral, accepted.revenueTransactions)).toBe(false);
  });

  it("unlocks a reward at the configured stamp maximum and preserves its redemption history", () => {
    const seed = createAdminSeed(); const account = seed.loyaltyAccounts.find((item) => item.customerId === "c-01")!;
    let data = { ...seed, loyaltyAccounts: seed.loyaltyAccounts.map((item) => item.customerId === account.customerId ? { ...item, stamps: 9 } : item) };
    data = registerServiceOperation(data, { id: "LAST-STAMP", customerId: account.customerId, serviceId: "fade", date: "2026-12-01", serviceCompleted: true, paymentConfirmed: true });
    const reward = data.rewards.find((item) => item.customerId === account.customerId && item.status === "Disponible");
    expect(data.loyaltyAccounts.find((item) => item.customerId === account.customerId)?.status).toBe("Recompensa disponible");
    expect(reward).toBeDefined();
    if (!reward) return;
    const redeemed = redeemRewardAsAdmin(data, reward.id, "2026-12-01");
    expect(redeemed.rewards.find((item) => item.id === reward.id)?.status).toBe("Canjeada");
    expect(redeemed.loyaltyAccounts.find((item) => item.customerId === account.customerId)?.stamps).toBe(0);
    expect(redeemed.revenueTransactions.find((item) => item.rewardId === reward.id)?.amount).toBe(0);
    expect(redeemRewardAsAdmin(redeemed, reward.id)).toBe(redeemed);
  });

  it("calculates financial totals only from paid non-cancelled monetary operations", () => {
    const data = createAdminSeed(); const current = getFinancialTransactions(data, 7, new Date("2026-11-28T12:00:00")); const summary = getFinancialSummary(current);
    const eligible = current.filter((item) => item.type !== "reward" && item.status === "pagado" && item.paymentStatus === "pagado" && item.amount > 0);
    expect(summary.serviceRevenue).toBe(eligible.filter((item) => item.type === "service").reduce((sum, item) => sum + item.amount, 0));
    expect(summary.productRevenue).toBe(eligible.filter((item) => item.type === "product").reduce((sum, item) => sum + item.amount, 0));
    expect(summary.completedServices).toBe(eligible.filter((item) => item.type === "service" && item.serviceStatus === "completado").length);
    expect(summary.productsSold).toBe(eligible.filter((item) => item.type === "product").length);
    expect(summary.total).toBe(summary.serviceRevenue + summary.productRevenue);
    expect(current.some((item) => item.status === "cancelado" || item.status === "anulado" || item.type === "reward" && item.amount === 0)).toBe(true);
    expect(getRevenueSeries(current, 7, new Date("2026-11-28T12:00:00"))).toHaveLength(7);
    expect(getRevenueSeries(getFinancialTransactions(data, 30, new Date("2026-11-28T12:00:00")), 30, new Date("2026-11-28T12:00:00"))).toHaveLength(6);
    expect(getRevenueSeries(getFinancialTransactions(data, 90, new Date("2026-11-28T12:00:00")), 90, new Date("2026-11-28T12:00:00"))).toHaveLength(6);
  });

  it("gives analytics buckets stable unique IDs and clear labels across month boundaries", () => {
    const data = createAdminSeed(); const now = new Date("2026-12-01T12:00:00");
    for (const days of [7, 30, 90] as const) {
      const revenue = getRevenueSeries(data.revenueTransactions, days, now);
      const activity = getActivitySeries(data.revenueTransactions, data.loyaltyTransactions, days, now);
      expect(new Set(revenue.map((bucket) => bucket.id)).size).toBe(revenue.length);
      expect(new Set(activity.map((bucket) => bucket.id)).size).toBe(activity.length);
      expect(new Set(revenue.map((bucket) => bucket.label)).size).toBe(revenue.length);
      expect(new Set(activity.map((bucket) => bucket.day)).size).toBe(activity.length);
    }
  });

  it("records product sales only as paid revenue, never as loyalty stamps", () => {
    const seed = createAdminSeed(); const unpaid = addProductSale(seed, { id: "P-PENDING", customerId: "c-01", productId: "matte", date: "2026-12-01", paid: false });
    expect(getFinancialSummary(unpaid.revenueTransactions).total).toBe(getFinancialSummary(seed.revenueTransactions).total);
    const paid = addProductSale(seed, { id: "P-PAID", customerId: "c-01", productId: "matte", date: "2026-12-01", paid: true });
    expect(paid.loyaltyTransactions).toHaveLength(seed.loyaltyTransactions.length);
  });

  it("uses versioned local state and recovers corrupt or incompatible storage", () => {
    expect(parseAdminDemoState("broken-json").rewards).toEqual(createAdminSeed().rewards);
    expect(parseAdminDemoState(JSON.stringify({ version: 1, data: createAdminSeed() })).appointments).toEqual(createAdminSeed().appointments);
    const storage = new Map<string, string>(); const fakeStorage = { getItem: (key: string) => storage.get(key) ?? null, setItem: (key: string, value: string) => storage.set(key, value) };
    const seed = createAdminSeed(); expect(writeAdminDemoState(seed, fakeStorage)).toBe(true);
    expect(JSON.parse(storage.get(ADMIN_DEMO_STORAGE_KEY)!).version).toBe(ADMIN_DEMO_SCHEMA_VERSION);
    expect(readAdminDemoState(fakeStorage)).toEqual(seed);
    expect(parseAdminDemoState(JSON.stringify({ version: 1, data: { loyalty: { stamps: 9 } } })).loyaltyAccounts[0].stamps).toBe(createAdminSeed().loyaltyAccounts[0].stamps);
  });
});

