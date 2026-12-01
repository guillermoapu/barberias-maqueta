import { barberConfig } from "@/config/business";
import type { AdminDemoData, DemoMember } from "@/types/admin";

export type DemoRegistrationInput = { displayName: string; email?: string; phone?: string; referralCode?: string };
export type MemberValidation = { ok: true; value: DemoRegistrationInput } | { ok: false; message: string };

export function validateDemoRegistration(input: DemoRegistrationInput, data: AdminDemoData): MemberValidation {
  const displayName = input.displayName.trim().replace(/\s+/g, " ");
  const email = input.email?.trim() ?? ""; const phone = input.phone?.trim() ?? ""; const referralCode = input.referralCode?.trim().toUpperCase() ?? "";
  if (displayName.length < 2 || displayName.length > 40) return { ok: false, message: "Escribe un alias de entre 2 y 40 caracteres." };
  if (email && (email.length > 100 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) return { ok: false, message: "Revisa el formato del correo ficticio opcional." };
  if (phone && (phone.length > 24 || !/^\+?[\d ()-]{7,20}$/.test(phone))) return { ok: false, message: "Revisa el teléfono ficticio opcional." };
  if (referralCode && !data.members.some((member) => member.referralCode.toUpperCase() === referralCode)) return { ok: false, message: "Ese código no pertenece a un perfil de demostración disponible." };
  return { ok: true, value: { displayName, ...(email ? { email } : {}), ...(phone ? { phone } : {}), ...(referralCode ? { referralCode } : {}) } };
}

export function createDemoMember(data: AdminDemoData, input: DemoRegistrationInput, options: { id: string; customerId: string; referralCode: string; date: string }): AdminDemoData {
  const valid = validateDemoRegistration(input, data);
  if (!valid.ok || !options.id || !options.customerId || !/^URB-DEMO-[A-Z0-9]{5}$/.test(options.referralCode) || data.members.some((m) => m.id === options.id || m.referralCode === options.referralCode) || data.customers.some((c) => c.id === options.customerId)) return data;
  const inviter = valid.value.referralCode ? data.members.find((m) => m.referralCode.toUpperCase() === valid.value.referralCode) : undefined;
  if (inviter?.customerId === options.customerId) return data;
  const member: DemoMember = { id: options.id, customerId: options.customerId, displayName: valid.value.displayName, ...(valid.value.email ? { email: valid.value.email } : {}), ...(valid.value.phone ? { phone: valid.value.phone } : {}), referralCode: options.referralCode, ...(inviter ? { referredByMemberId: inviter.id } : {}), createdAt: options.date };
  const customer = { id: options.customerId, name: member.displayName, phone: member.phone ?? "DEMO · SIN TELÉFONO", visits: 0, stamps: 0, rewards: 0, lastVisit: "—", status: "Activo" as const };
  const account = { customerId: customer.id, customer: customer.name, stamps: 0, total: barberConfig.loyaltyDemo.stampsTotal, redeemed: 0, status: "En curso" as const };
  const referral = inviter ? [{ id: `REF-${member.id}`, referrer: inviter.displayName, referrerCustomerId: inviter.customerId, referrerMemberId: inviter.id, code: inviter.referralCode, referred: member.displayName, referredCustomerId: member.customerId, referredMemberId: member.id, status: "Pendiente" as const, reward: "Pendiente de validación administrativa", date: options.date }] : [];
  return { ...data, members: [...data.members, member], customers: [customer, ...data.customers], loyaltyAccounts: [account, ...data.loyaltyAccounts], referrals: [...referral, ...data.referrals], activeMemberId: member.id };
}

export function selectDemoMember(data: AdminDemoData, memberId: string): AdminDemoData {
  return data.members.some((member) => member.id === memberId) ? { ...data, activeMemberId: memberId } : data;
}

export function makeDemoToken(): string {
  const bytes = new Uint8Array(5);
  if (typeof crypto !== "undefined" && "getRandomValues" in crypto) crypto.getRandomValues(bytes);
  else for (let index = 0; index < bytes.length; index += 1) bytes[index] = Math.floor(Math.random() * 256);
  return [...bytes].map((byte) => (byte % 36).toString(36)).join("").toUpperCase();
}
