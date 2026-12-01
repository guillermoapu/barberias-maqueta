import { createAdminSeed } from "@/data/admin/seed";
import type { AdminDemoData, DemoMember } from "@/types/admin";

export const ADMIN_DEMO_SCHEMA_VERSION = 3;
export const ADMIN_DEMO_STORAGE_KEY = "urban-barber-demo-state-v3";
export const LEGACY_ADMIN_DEMO_STORAGE_KEY = "urban-barber-demo-state-v2";
type VersionedState = { version: number; data: AdminDemoData };

function isRecord(value: unknown): value is Record<string, unknown> { return Boolean(value && typeof value === "object" && !Array.isArray(value)); }
function validBase(data: Record<string, unknown>) {
  const arrays = ["appointments", "customers", "barbers", "services", "products", "loyaltyAccounts", "loyaltyTransactions", "rewards", "revenueTransactions", "referrals"];
  return arrays.every((key) => Array.isArray(data[key])) && isRecord(data.settings)
    && (data.loyaltyAccounts as AdminDemoData["loyaltyAccounts"]).every((account) => account && typeof account.customerId === "string" && Number.isInteger(account.stamps) && account.stamps >= 0 && Number.isInteger(account.total) && account.stamps <= account.total)
    && (data.revenueTransactions as AdminDemoData["revenueTransactions"]).every((item) => item && typeof item.id === "string" && Number.isFinite(item.amount) && item.amount >= 0);
}
function membersForLegacy(data: Pick<AdminDemoData, "customers" | "loyaltyAccounts">): DemoMember[] {
  return data.loyaltyAccounts.map((account, index) => {
    const customer = data.customers.find((item) => item.id === account.customerId);
    return { id: `member-${account.customerId}`, customerId: account.customerId, displayName: customer?.name ?? account.customer, referralCode: `URB-DEMO-${String(index + 1).padStart(2, "0")}K${String.fromCharCode(65 + index % 26)}`, createdAt: new Date().toISOString().slice(0, 10) };
  });
}
function alignReferralCodes(data: AdminDemoData): AdminDemoData {
  const referrals = data.referrals.map((referral) => {
    const member = data.members.find((item) => item.customerId === referral.referrerCustomerId);
    return member ? { ...referral, code: member.referralCode, referrerMemberId: member.id } : referral;
  });
  return { ...data, referrals };
}

export function parseAdminDemoState(raw: string | null): AdminDemoData {
  if (!raw) return createAdminSeed();
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed) || !isRecord(parsed.data) || !validBase(parsed.data)) return createAdminSeed();
    const data = parsed.data as unknown as AdminDemoData;
    if (parsed.version === 2) return alignReferralCodes({ ...data, members: membersForLegacy(data), activeMemberId: null });
    if (parsed.version !== ADMIN_DEMO_SCHEMA_VERSION || !Array.isArray(data.members) || !(data.activeMemberId === null || typeof data.activeMemberId === "string")) return createAdminSeed();
    if (data.members.some((member) => !member || typeof member.id !== "string" || typeof member.customerId !== "string" || typeof member.displayName !== "string" || typeof member.referralCode !== "string")) return createAdminSeed();
    if (data.activeMemberId && !data.members.some((member) => member.id === data.activeMemberId)) return createAdminSeed();
    return alignReferralCodes(data);
  } catch { return createAdminSeed(); }
}

export function readAdminDemoState(storage?: Pick<Storage, "getItem">): AdminDemoData {
  try {
    const current = storage?.getItem(ADMIN_DEMO_STORAGE_KEY);
    return parseAdminDemoState(current ?? storage?.getItem(LEGACY_ADMIN_DEMO_STORAGE_KEY) ?? null);
  } catch { return createAdminSeed(); }
}
export function writeAdminDemoState(data: AdminDemoData, storage?: Pick<Storage, "setItem">): boolean {
  try { storage?.setItem(ADMIN_DEMO_STORAGE_KEY, JSON.stringify({ version: ADMIN_DEMO_SCHEMA_VERSION, data } satisfies VersionedState)); return Boolean(storage); }
  catch { return false; }
}
export function resetAdminDemoState(storage?: Pick<Storage, "removeItem">): AdminDemoData {
  const seed = createAdminSeed();
  try { storage?.removeItem(ADMIN_DEMO_STORAGE_KEY); storage?.removeItem(LEGACY_ADMIN_DEMO_STORAGE_KEY); } catch { /* memory reset still succeeds */ }
  return seed;
}

export function canPersistDemoState(storage?: Pick<Storage, "setItem" | "removeItem">): boolean {
  if (!storage) return false;
  const key = "urban-barber-storage-check";
  try { storage.setItem(key, "ok"); storage.removeItem(key); return true; } catch { return false; }
}
