import { barberConfig } from "@/config/business";
import type { AdminDemoData, LoyaltyTransaction, Referral, RevenueTransaction } from "@/types/admin";

export type ServiceOperationInput = { id: string; customerId: string; serviceId: string; date: string; appointmentId?: string; serviceCompleted: boolean; paymentConfirmed: boolean };

function creditStamp(data: AdminDemoData, customerId: string, operationId: string, kind: LoyaltyTransaction["type"], date: string): AdminDemoData {
  if (data.loyaltyTransactions.some((item) => item.operationId === operationId)) return data;
  const account = data.loyaltyAccounts.find((item) => item.customerId === customerId);
  if (!account || account.status === "Inactiva" || account.stamps >= account.total) return data;
  const stamps = account.stamps + 1;
  const rewardId = stamps === account.total ? `RW-${operationId}` : undefined;
  return {
    ...data,
    loyaltyAccounts: data.loyaltyAccounts.map((item) => item.customerId === customerId ? { ...item, stamps, status: stamps === item.total ? "Recompensa disponible" : "En curso" } : item),
    customers: data.customers.map((item) => item.id === customerId ? { ...item, stamps, visits: kind === "Sello simulado" ? item.visits + 1 : item.visits } : item),
    loyaltyTransactions: [{ id: `LT-${operationId}`, operationId, customerId, customer: account.customer, type: kind, date, note: kind === "Bono referido" ? "Bono por primer servicio pagado de un cliente referido · demo" : "Servicio completado y pago confirmado · demo" }, ...data.loyaltyTransactions],
    rewards: rewardId ? [{ id: rewardId, customerId, customer: account.customer, cycle: Math.max(0, ...data.rewards.filter((item) => item.customerId === customerId).map((item) => item.cycle)) + 1, status: "Disponible", issuedAt: date, sourceOperationId: operationId }, ...data.rewards] : data.rewards,
  };
}

export function registerServiceOperation(data: AdminDemoData, input: ServiceOperationInput): AdminDemoData {
  if (!input.id || data.revenueTransactions.some((item) => item.id === input.id)) return data;
  const customer = data.customers.find((item) => item.id === input.customerId);
  const service = data.services.find((item) => item.id === input.serviceId);
  const appointment = input.appointmentId ? data.appointments.find((item) => item.id === input.appointmentId) : undefined;
  if (!customer || !service || (input.appointmentId && (!appointment || appointment.status === "Cancelada"))) return data;
  const completed = input.serviceCompleted;
  const paid = completed && input.paymentConfirmed;
  const transaction: RevenueTransaction = { id: input.id, type: "service", concept: service.name, customerId: customer.id, customer: customer.name, serviceId: service.id, date: input.date, ...(paid ? { paymentDate: input.date } : {}), amount: service.price, status: !completed ? "pendiente" : paid ? "pagado" : "pendiente", paymentStatus: paid ? "pagado" : "pendiente", serviceStatus: completed ? "completado" : "pendiente", ...(appointment ? { appointmentId: appointment.id } : {}) };
  let next: AdminDemoData = { ...data, revenueTransactions: [transaction, ...data.revenueTransactions], appointments: appointment ? data.appointments.map((item) => item.id === appointment.id ? { ...item, status: completed ? "Completada" : item.status } : item) : data.appointments };
  if (paid) next = creditStamp(next, customer.id, `SERVICE-${input.id}`, "Sello simulado", input.date);
  return next;
}

export function confirmServicePayment(data: AdminDemoData, transactionId: string, date = new Date().toLocaleDateString("en-CA")): AdminDemoData {
  const transaction = data.revenueTransactions.find((item) => item.id === transactionId && item.type === "service" && item.serviceStatus === "completado" && item.paymentStatus === "pendiente" && item.status === "pendiente");
  if (!transaction) return data;
  let next: AdminDemoData = { ...data, revenueTransactions: data.revenueTransactions.map((item) => item.id === transaction.id ? { ...item, status: "pagado", paymentStatus: "pagado", paymentDate: date } : item) };
  if (!next.loyaltyTransactions.some((item) => item.operationId === `SERVICE-${transaction.id}`)) next = creditStamp(next, transaction.customerId, `SERVICE-${transaction.id}`, "Sello simulado", date);
  return next;
}

export function addProductSale(data: AdminDemoData, input: { id: string; customerId: string; productId: string; date: string; paid: boolean }): AdminDemoData {
  if (!input.id || data.revenueTransactions.some((item) => item.id === input.id)) return data;
  const customer = data.customers.find((item) => item.id === input.customerId);
  const product = data.products.find((item) => item.id === input.productId);
  if (!customer || !product) return data;
  const transaction: RevenueTransaction = { id: input.id, type: "product", concept: product.name, customerId: customer.id, customer: customer.name, productId: product.id, date: input.date, ...(input.paid ? { paymentDate: input.date } : {}), amount: product.price, status: input.paid ? "pagado" : "pendiente", paymentStatus: input.paid ? "pagado" : "pendiente" };
  return { ...data, revenueTransactions: [transaction, ...data.revenueTransactions] };
}

export function decideReferral(data: AdminDemoData, referralId: string, decision: "Validado" | "Rechazado", rejectionReason = ""): AdminDemoData {
  const referral = data.referrals.find((item) => item.id === referralId && item.status === "Pendiente");
  if (!referral) return data;
  if (referral.referredCustomerId === referral.referrerCustomerId) return data;
  if (decision === "Validado") {
    if (!isReferralEligible(data.referrals, referral, data.revenueTransactions, data.loyaltyAccounts)) return data;
  }
  let next: AdminDemoData = { ...data, referrals: data.referrals.map((item) => item.id === referralId ? { ...item, status: decision, reward: decision === "Validado" ? "1 sello ilustrativo" : "Sin recompensa", rejectionReason: decision === "Rechazado" ? rejectionReason.trim().slice(0, 160) || "Condiciones de demostración no cumplidas" : undefined, bonusOperationId: decision === "Validado" ? `REFERRAL-${item.id}` : undefined } : item) };
  if (decision === "Validado") next = creditStamp(next, referral.referrerCustomerId, `REFERRAL-${referral.id}`, "Bono referido", new Date().toLocaleDateString("en-CA"));
  return next;
}

export function linkReferralService(data: AdminDemoData, referralId: string, transactionId: string): AdminDemoData {
  const referral = data.referrals.find((item) => item.id === referralId && item.status === "Pendiente");
  const transaction = data.revenueTransactions.find((item) => item.id === transactionId && item.type === "service" && item.customerId === referral?.referredCustomerId && item.serviceStatus === "completado" && item.paymentStatus === "pagado" && item.status === "pagado");
  if (!referral || !transaction || data.referrals.some((item) => item.id !== referral.id && item.serviceTransactionId === transaction.id)) return data;
  if (referral.referredMemberId) {
    const paidServices = data.revenueTransactions.filter((item) => item.type === "service" && item.customerId === referral.referredCustomerId && item.serviceStatus === "completado" && item.paymentStatus === "pagado" && item.status === "pagado").sort((a, b) => a.date.localeCompare(b.date));
    if (paidServices[0]?.id !== transaction.id) return data;
  }
  return { ...data, referrals: data.referrals.map((item) => item.id === referral.id ? { ...item, serviceTransactionId: transaction.id } : item) };
}

export function redeemRewardAsAdmin(data: AdminDemoData, rewardId: string, date = new Date().toLocaleDateString("en-CA")): AdminDemoData {
  const reward = data.rewards.find((item) => item.id === rewardId && item.status === "Disponible");
  if (!reward) return data;
  const account = data.loyaltyAccounts.find((item) => item.customerId === reward.customerId);
  if (!account || account.stamps < account.total) return data;
  return {
    ...data,
    rewards: data.rewards.map((item) => item.id === rewardId ? { ...item, status: "Canjeada", redeemedAt: date } : item),
    loyaltyAccounts: data.loyaltyAccounts.map((item) => item.customerId === reward.customerId ? { ...item, stamps: 0, redeemed: item.redeemed + 1, status: "En curso" } : item),
    customers: data.customers.map((item) => item.id === reward.customerId ? { ...item, stamps: 0, rewards: item.rewards + 1 } : item),
    loyaltyTransactions: [{ id: `LT-REDEEM-${rewardId}`, operationId: `REDEEM-${rewardId}`, customerId: reward.customerId, customer: reward.customer, type: "Canje simulado", date, note: `Canje administrativo · ${barberConfig.loyaltyDemo.reward} · sin ingreso monetario` }, ...data.loyaltyTransactions],
    revenueTransactions: [{ id: `REWARD-${rewardId}`, type: "reward", concept: barberConfig.loyaltyDemo.reward, customerId: reward.customerId, customer: reward.customer, date, amount: 0, status: "canjeado", paymentStatus: "no aplica", rewardId }, ...data.revenueTransactions],
  };
}

export function getFinancialTransactions(data: AdminDemoData, days: 7 | 30 | 90, now = new Date()): RevenueTransaction[] {
  const start = new Date(now); start.setHours(0, 0, 0, 0); start.setDate(start.getDate() - days + 1);
  const startKey = start.toLocaleDateString("en-CA"); const endKey = now.toLocaleDateString("en-CA");
  return data.revenueTransactions.filter((item) => { const date = item.paymentStatus === "pagado" ? item.paymentDate ?? item.date : item.date; return date >= startKey && date <= endKey; });
}

export function getFinancialSummary(transactions: RevenueTransaction[]) {
  const paid = transactions.filter((item) => item.status === "pagado" && item.paymentStatus === "pagado" && item.amount > 0);
  const serviceSales = paid.filter((item) => item.type === "service"); const productSales = paid.filter((item) => item.type === "product");
  const total = paid.reduce((sum, item) => sum + item.amount, 0);
  const completed = transactions.filter((item) => item.type === "service" && item.serviceStatus === "completado" && item.paymentStatus === "pagado" && item.status === "pagado").length;
  return { total, serviceRevenue: serviceSales.reduce((sum, item) => sum + item.amount, 0), productRevenue: productSales.reduce((sum, item) => sum + item.amount, 0), completedServices: completed, productsSold: productSales.length, averageTicket: paid.length ? total / paid.length : 0 };
}

function bucketLabel(start: Date, end: Date) {
  const month = (date: Date) => date.toLocaleDateString("es-PE", { month: "short" });
  return start.getMonth() === end.getMonth() ? `${start.getDate()}–${end.getDate()} ${month(end)}` : `${start.getDate()} ${month(start)}–${end.getDate()} ${month(end)}`;
}

export function getRevenueSeries(transactions: RevenueTransaction[], days: 7 | 30 | 90, now = new Date()) {
  const buckets = days === 7 ? 7 : days === 30 ? 6 : 6; const interval = days === 7 ? 1 : days === 30 ? 5 : 15;
  return Array.from({ length: buckets }, (_, index) => {
    const end = new Date(now); end.setHours(23, 59, 59, 999); end.setDate(end.getDate() - (buckets - 1 - index) * interval);
    const start = new Date(end); start.setDate(start.getDate() - interval + 1); start.setHours(0, 0, 0, 0);
    const from = start.toLocaleDateString("en-CA"); const to = end.toLocaleDateString("en-CA"); const selected = transactions.filter((item) => { const date = item.paymentDate ?? item.date; return date >= from && date <= to && item.status === "pagado" && item.paymentStatus === "pagado"; });
    return { id: from, label: days === 7 ? end.toLocaleDateString("es-PE", { weekday: "short" }) : bucketLabel(start, end), services: selected.filter((item) => item.type === "service").reduce((sum, item) => sum + item.amount, 0), products: selected.filter((item) => item.type === "product").reduce((sum, item) => sum + item.amount, 0) };
  });
}

export function getActivitySeries(transactions: RevenueTransaction[], loyaltyTransactions: AdminDemoData["loyaltyTransactions"], days: 7 | 30 | 90, now = new Date()) {
  const buckets = days === 7 ? 7 : 6; const interval = days === 7 ? 1 : days === 30 ? 5 : 15;
  return Array.from({ length: buckets }, (_, index) => {
    const end = new Date(now); end.setHours(23, 59, 59, 999); end.setDate(end.getDate() - (buckets - 1 - index) * interval);
    const start = new Date(end); start.setDate(start.getDate() - interval + 1); start.setHours(0, 0, 0, 0);
    const from = start.toLocaleDateString("en-CA"); const to = end.toLocaleDateString("en-CA");
    const appointments = transactions.filter((item) => item.type === "service" && item.serviceStatus === "completado" && item.date >= from && item.date <= to).length;
    const loyalty = loyaltyTransactions.filter((item) => item.date >= from && item.date <= to).length;
    return { id: from, day: days === 7 ? end.toLocaleDateString("es-PE", { weekday: "short" }) : bucketLabel(start, end), appointments, loyalty };
  });
}

export function isReferralEligible(referrals: Referral[], referral: Referral, transactions: RevenueTransaction[], accounts?: AdminDemoData["loyaltyAccounts"]): boolean {
  const referrer = accounts?.find((item) => item.customerId === referral.referrerCustomerId);
  const qualifying = transactions.filter((item) => item.type === "service" && item.customerId === referral.referredCustomerId && item.serviceStatus === "completado" && item.paymentStatus === "pagado" && item.status === "pagado").sort((a, b) => a.date.localeCompare(b.date));
  return referral.referrerCustomerId !== referral.referredCustomerId && referral.status === "Pendiente" && (!accounts || Boolean(referrer && referrer.stamps < referrer.total)) && Boolean(qualifying.find((item) => item.id === referral.serviceTransactionId)) && (!referral.referredMemberId || qualifying[0]?.id === referral.serviceTransactionId) && !referrals.some((item) => item.id !== referral.id && item.referredCustomerId === referral.referredCustomerId && item.status === "Validado");
}
