import { barberConfig } from "@/config/business";
import { barbers as publicBarbers, products as publicProducts, services as publicServices } from "@/data/catalog";
import type { AdminDemoData, Appointment, DemoMember, Referral, RevenueTransaction } from "@/types/admin";

const day = (offset: number) => { const date = new Date("2026-11-28T12:00:00-03:00"); date.setDate(date.getDate() + offset); return date.toISOString().slice(0, 10); };
const customerSeeds = [
  ["c-01", "Mateo Rivas", 8, 8, 0], ["c-02", "Tomás Vega", 20, 10, 1], ["c-03", "Nicolás Paredes", 4, 4, 0], ["c-04", "Bruno Castillo", 6, 6, 0], ["c-05", "Santiago León", 20, 10, 1], ["c-06", "Lucas Méndez", 3, 3, 0], ["c-07", "Joaquín Salas", 15, 5, 1], ["c-08", "Gabriel Torres", 2, 2, 0], ["c-09", "Emiliano Cruz", 7, 7, 0], ["c-10", "Benjamín Paz", 9, 9, 0], ["c-11", "Julián Flores", 5, 5, 0], ["c-12", "Franco Núñez", 11, 1, 1],
] as const;
const customers: AdminDemoData["customers"] = customerSeeds.map(([id, name, visits, stamps, rewards], index) => ({ id, name, phone: `DEMO · 000-${String(index + 1).padStart(3, "0")}`, visits, stamps: Math.min(stamps, barberConfig.loyaltyDemo.stampsTotal), rewards, lastVisit: day(-(index % 8 + 1)), status: index === 11 ? "Inactivo" : "Activo" }));

const barbers: AdminDemoData["barbers"] = publicBarbers.map((item, index) => ({ id: item.id, name: item.name, specialty: item.specialty, image: item.image, status: "Activo", services: index === 0 ? ["Fade / Degradado", "Corte Premium"] : index === 1 ? ["Corte clásico", "Perfilado de barba"] : ["Corte Premium", "Diseño de cejas"], hours: "Lun–Sáb · 10:00–20:00" }));
const services: AdminDemoData["services"] = publicServices.map((item) => ({ id: item.id, name: item.name, category: item.category, description: item.description, price: item.price, duration: item.duration, status: "Activo", source: "catalog" }));
const products: AdminDemoData["products"] = publicProducts.map((item, index) => ({ id: item.id, name: item.name, category: item.category, description: item.description, price: item.price, image: item.image, status: "Activo", availability: index === 4 ? "Bajo stock" : "Disponible", source: "catalog" }));
const appointments: Appointment[] = [
  { id: "C-2401", customerId: "c-01", customer: "Mateo Rivas", serviceId: "fade", service: "Fade / Degradado", barberId: "alex", barber: "Alex", date: day(0), time: "11:30", duration: 45, status: "Confirmada", notes: "Mantener largo superior." },
  { id: "C-2402", customerId: "c-02", customer: "Tomás Vega", serviceId: "combo", service: "Corte + Barba", barberId: "marco", barber: "Marco", date: day(0), time: "12:00", duration: 60, status: "Pendiente", notes: "Primera visita de demostración." },
  { id: "C-2403", customerId: "c-04", customer: "Bruno Castillo", serviceId: "premium", service: "Corte Premium", barberId: "diego", barber: "Diego", date: day(0), time: "14:30", duration: 60, status: "Confirmada", notes: "Preferencia por tijera." },
  { id: "C-2404", customerId: "c-05", customer: "Santiago León", serviceId: "classic", service: "Corte clásico", barberId: "marco", barber: "Marco", date: day(0), time: "16:00", duration: 30, status: "Pendiente", notes: "" },
  { id: "C-2405", customerId: "c-06", customer: "Lucas Méndez", serviceId: "beard", service: "Perfilado de barba", barberId: "alex", barber: "Alex", date: day(1), time: "10:30", duration: 20, status: "Confirmada", notes: "" },
  { id: "C-2406", customerId: "c-07", customer: "Joaquín Salas", serviceId: "wash", service: "Corte + Lavado + Styling", barberId: "diego", barber: "Diego", date: day(1), time: "12:00", duration: 60, status: "Pendiente", notes: "" },
  { id: "C-2407", customerId: "c-08", customer: "Gabriel Torres", serviceId: "fade", service: "Fade / Degradado", barberId: "alex", barber: "Alex", date: day(1), time: "15:30", duration: 45, status: "Confirmada", notes: "" },
  { id: "C-2408", customerId: "c-09", customer: "Emiliano Cruz", serviceId: "classic", service: "Corte clásico", barberId: "marco", barber: "Marco", date: day(-1), time: "11:00", duration: 30, status: "Completada", notes: "Sello acreditado en simulación." },
  { id: "C-2409", customerId: "c-10", customer: "Benjamín Paz", serviceId: "premium", service: "Corte Premium", barberId: "diego", barber: "Diego", date: day(-1), time: "13:00", duration: 60, status: "Completada", notes: "" },
  { id: "C-2410", customerId: "c-11", customer: "Julián Flores", serviceId: "combo", service: "Corte + Barba", barberId: "alex", barber: "Alex", date: day(2), time: "17:00", duration: 60, status: "Cancelada", notes: "Cancelación ficticia para la demo." },
  { id: "C-2411", customerId: "c-03", customer: "Nicolás Paredes", serviceId: "brows", service: "Diseño de cejas", barberId: "diego", barber: "Diego", date: day(2), time: "10:00", duration: 15, status: "Confirmada", notes: "" },
  { id: "C-2412", customerId: "c-12", customer: "Franco Núñez", serviceId: "treatment", service: "Tratamiento capilar", barberId: "marco", barber: "Marco", date: day(3), time: "16:30", duration: 30, status: "Pendiente", notes: "" },
];
const referrals: Referral[] = [
  { id: "R-101", referrer: "Mateo Rivas", referrerCustomerId: "c-01", code: "URB-DEMO-01KA", referred: "Benjamín Paz", referredCustomerId: "c-10", serviceTransactionId: "V-1002", status: "Pendiente", reward: "1 sello ilustrativo", date: day(0) },
  { id: "R-102", referrer: "Tomás Vega", referrerCustomerId: "c-02", code: "URB-DEMO-02KB", referred: "Emiliano Cruz", referredCustomerId: "c-09", serviceTransactionId: "V-1001", status: "Pendiente", reward: "1 sello ilustrativo", date: day(-1) },
  { id: "R-103", referrer: "Santiago León", referrerCustomerId: "c-05", code: "URB-DEMO-05KE", referred: "Cliente demo 04", referredCustomerId: "c-04", serviceTransactionId: "V-1004", status: "Pendiente", reward: "1 sello ilustrativo", date: day(-2) },
  { id: "R-104", referrer: "Lucas Méndez", referrerCustomerId: "c-06", code: "URB-DEMO-06KF", referred: "Cliente demo 05", referredCustomerId: "c-05", status: "Pendiente", reward: "1 sello ilustrativo", date: day(-3) },
  { id: "R-105", referrer: "Joaquín Salas", referrerCustomerId: "c-07", code: "URB-DEMO-07KG", referred: "Cliente demo 06", referredCustomerId: "c-06", status: "Pendiente", reward: "1 sello ilustrativo", date: day(-4) },
  { id: "R-106", referrer: "Gabriel Torres", referrerCustomerId: "c-08", code: "URB-DEMO-08KH", referred: "Gabriel Torres", referredCustomerId: "c-08", status: "Pendiente", reward: "1 sello ilustrativo", date: day(-5) },
];
const loyaltyAccounts: AdminDemoData["loyaltyAccounts"] = customers.slice(0, 10).map((customer) => ({ customerId: customer.id, customer: customer.name, stamps: customer.stamps, total: barberConfig.loyaltyDemo.stampsTotal, redeemed: customer.rewards, status: customer.stamps >= barberConfig.loyaltyDemo.stampsTotal ? "Recompensa disponible" : "En curso" }));
const members: DemoMember[] = loyaltyAccounts.map((account, index) => ({ id: `member-${account.customerId}`, customerId: account.customerId, displayName: account.customer, referralCode: `URB-DEMO-${String(index + 1).padStart(2, "0")}K${String.fromCharCode(65 + index)}`, createdAt: day(-20 - index) }));

export function createAdminSeed(): AdminDemoData {
  const revenueTransactions: RevenueTransaction[] = [
    { id: "V-1001", type: "service", concept: "Corte clásico", customerId: "c-09", customer: "Emiliano Cruz", serviceId: "classic", date: day(-1), amount: 25, status: "pagado", paymentStatus: "pagado", serviceStatus: "completado", appointmentId: "C-2408" },
    { id: "V-1002", type: "service", concept: "Corte Premium", customerId: "c-10", customer: "Benjamín Paz", serviceId: "premium", date: day(-1), amount: 45, status: "pagado", paymentStatus: "pagado", serviceStatus: "completado", appointmentId: "C-2409" },
    { id: "V-1003", type: "service", concept: "Corte + Barba", customerId: "c-02", customer: "Tomás Vega", serviceId: "combo", date: day(-8), amount: 50, status: "pagado", paymentStatus: "pagado", serviceStatus: "completado", appointmentId: "C-OLD-03" },
    { id: "V-1004", type: "service", concept: "Fade / Degradado", customerId: "c-04", customer: "Bruno Castillo", serviceId: "fade", date: day(-12), amount: 35, status: "pagado", paymentStatus: "pagado", serviceStatus: "completado", appointmentId: "C-OLD-04" },
    { id: "V-1005", type: "service", concept: "Corte clásico", customerId: "c-05", customer: "Santiago León", serviceId: "classic", date: day(-2), amount: 25, status: "pendiente", paymentStatus: "pendiente", serviceStatus: "completado", appointmentId: "C-OLD-05" },
    { id: "V-1006", type: "service", concept: "Corte + Barba", customerId: "c-11", customer: "Julián Flores", serviceId: "combo", date: day(-4), amount: 50, status: "cancelado", paymentStatus: "no aplica", serviceStatus: "cancelado", appointmentId: "C-2410" },
    { id: "V-1007", type: "product", concept: "Cera Matte Finish", customerId: "c-01", customer: "Mateo Rivas", productId: "matte", date: day(-2), amount: 35, status: "pagado", paymentStatus: "pagado" },
    { id: "V-1008", type: "product", concept: "Pomada Strong Hold", customerId: "c-03", customer: "Nicolás Paredes", productId: "pomade", date: day(-7), amount: 40, status: "pagado", paymentStatus: "pagado" },
    { id: "V-1009", type: "product", concept: "Aceite para barba", customerId: "c-06", customer: "Lucas Méndez", productId: "oil", date: day(-3), amount: 30, status: "anulado", paymentStatus: "pagado" },
    { id: "V-1010", type: "reward", concept: "Corte gratis · recompensa demo", customerId: "c-02", customer: "Tomás Vega", date: day(-14), amount: 0, status: "canjeado", paymentStatus: "no aplica", rewardId: "RW-seed-02" },
  ];
  const loyaltyTransactions: AdminDemoData["loyaltyTransactions"] = [];
  const rewards: AdminDemoData["rewards"] = [];
  const historicalServices = [{ id: "classic", name: "Corte clásico", amount: 25 }, { id: "fade", name: "Fade / Degradado", amount: 35 }, { id: "premium", name: "Corte Premium", amount: 45 }, { id: "combo", name: "Corte + Barba", amount: 50 }];
  for (const account of loyaltyAccounts) {
    const existing = revenueTransactions.filter((item) => item.customerId === account.customerId && item.type === "service" && item.status === "pagado" && item.paymentStatus === "pagado" && item.serviceStatus === "completado");
    for (const item of existing) loyaltyTransactions.push({ id: `LT-${item.id}`, operationId: `SERVICE-${item.id}`, customerId: item.customerId, customer: item.customer, type: "Sello simulado", date: item.date, note: "Servicio completado y pago confirmado · historial de demostración" });
    const earned = account.stamps + account.redeemed * barberConfig.loyaltyDemo.stampsTotal;
    for (let index = existing.length; index < earned; index += 1) {
      const service = historicalServices[index % historicalServices.length]; const id = `H-${account.customerId}-${String(index + 1).padStart(2, "0")}`; const date = day(-Math.max(1, earned - index));
      revenueTransactions.push({ id, type: "service", concept: service.name, customerId: account.customerId, customer: account.customer, serviceId: service.id, date, amount: service.amount, status: "pagado", paymentStatus: "pagado", serviceStatus: "completado" });
      loyaltyTransactions.push({ id: `LT-${id}`, operationId: `SERVICE-${id}`, customerId: account.customerId, customer: account.customer, type: "Sello simulado", date, note: "Servicio completado y pago confirmado · historial de demostración" });
    }
    for (let cycle = 1; cycle <= account.redeemed; cycle += 1) {
      const rewardId = `RW-${account.customerId}-${cycle}`; const redeemedAt = day(-Math.max(2, cycle * 14)); const issuedAt = day(-Math.max(3, cycle * 14 + 10));
      rewards.push({ id: rewardId, customerId: account.customerId, customer: account.customer, cycle, status: "Canjeada", issuedAt, redeemedAt, sourceOperationId: `SEED-${rewardId}` });
      revenueTransactions.push({ id: `REWARD-${rewardId}`, type: "reward", concept: barberConfig.loyaltyDemo.reward, customerId: account.customerId, customer: account.customer, date: redeemedAt, amount: 0, status: "canjeado", paymentStatus: "no aplica", rewardId });
      loyaltyTransactions.push({ id: `LT-REDEEM-${rewardId}`, operationId: `REDEEM-${rewardId}`, customerId: account.customerId, customer: account.customer, type: "Canje simulado", date: redeemedAt, note: "Canje administrativo de recompensa gratuita · historial demo" });
    }
    if (account.stamps === account.total) rewards.push({ id: `RW-${account.customerId}-${account.redeemed + 1}`, customerId: account.customerId, customer: account.customer, cycle: account.redeemed + 1, status: "Disponible", issuedAt: day(-2), sourceOperationId: `SEED-CURRENT-${account.customerId}` });
  }
  loyaltyTransactions.sort((a, b) => b.date.localeCompare(a.date));
  return {
    appointments: appointments.map((item) => ({ ...item })), customers: customers.map((item) => ({ ...item })), barbers: barbers.map((item) => ({ ...item, services: [...item.services] })), services: services.map((item) => ({ ...item })), products: products.map((item) => ({ ...item })), loyaltyAccounts: loyaltyAccounts.map((item) => ({ ...item })),
    loyaltyTransactions, rewards, revenueTransactions, referrals: referrals.map((item) => { const referrer = members.find((member) => member.customerId === item.referrerCustomerId); return referrer ? { ...item, code: referrer.referralCode, referrerMemberId: referrer.id } : { ...item }; }), members: members.map((item) => ({ ...item })), activeMemberId: null,
    settings: { name: barberConfig.brand.name, tagline: barberConfig.brand.tagline, description: barberConfig.brand.description, whatsapp: barberConfig.contact.whatsapp, address: barberConfig.contact.address, email: "", country: "Perú", locale: barberConfig.locale, currency: barberConfig.currency, timezone: barberConfig.timezone, accent: barberConfig.theme.accent, products: true, bookingRequests: true, loyalty: true, referrals: true },
  };
}

export const weeklyActivity = [{ id: "weekday-mon", day: "Lun", appointments: 8, loyalty: 4 }, { id: "weekday-tue", day: "Mar", appointments: 12, loyalty: 7 }, { id: "weekday-wed", day: "Mié", appointments: 9, loyalty: 5 }, { id: "weekday-thu", day: "Jue", appointments: 15, loyalty: 10 }, { id: "weekday-fri", day: "Vie", appointments: 18, loyalty: 12 }, { id: "weekday-sat", day: "Sáb", appointments: 22, loyalty: 16 }, { id: "weekday-sun", day: "Dom", appointments: 3, loyalty: 2 }];
export const activityEvents = [
  { id: "a1", title: "Cita registrada", detail: "Mateo Rivas · Fade / Degradado", time: "Hace 12 min", kind: "appointment" as const },
  { id: "a2", title: "Visita completada", detail: "Emiliano Cruz · sello simulado", time: "Hace 48 min", kind: "loyalty" as const },
  { id: "a3", title: "Cliente añadido", detail: "Franco Núñez · registro demo", time: "Ayer · 17:20", kind: "customer" as const },
  { id: "a4", title: "Producto actualizado", detail: "Shampoo fortalecedor · disponibilidad demo", time: "Ayer · 15:04", kind: "product" as const },
];
