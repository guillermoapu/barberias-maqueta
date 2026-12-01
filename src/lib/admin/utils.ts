import type { AdminDemoData, Appointment, Product, Service } from "@/types/admin";

export function filterServices(services: Service[], query: string, status = "Todos"): Service[] {
  const term = query.trim().toLocaleLowerCase();
  return services.filter((service) => (!term || `${service.name} ${service.category} ${service.description}`.toLocaleLowerCase().includes(term)) && (status === "Todos" || service.status === status));
}
export function filterProducts(products: Product[], query: string, category = "Todos", status = "Todos"): Product[] {
  const term = query.trim().toLocaleLowerCase();
  return products.filter((product) => (!term || `${product.name} ${product.category} ${product.description}`.toLocaleLowerCase().includes(term)) && (category === "Todos" || product.category === category) && (status === "Todos" || product.status === status));
}
export function filterCustomers(customers: AdminDemoData["customers"], query: string): AdminDemoData["customers"] {
  const term = query.trim().toLocaleLowerCase();
  return customers.filter((customer) => !term || `${customer.name} ${customer.id} ${customer.phone}`.toLocaleLowerCase().includes(term));
}
export function filterAppointments(appointments: Appointment[], query: string, status = "Todos", barber = "Todos"): Appointment[] {
  const term = query.trim().toLocaleLowerCase();
  return appointments.filter((item) => (!term || `${item.customer} ${item.service} ${item.id}`.toLocaleLowerCase().includes(term)) && (status === "Todos" || item.status === status) && (barber === "Todos" || item.barberId === barber)).sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`));
}
export function setAppointmentStatus(items: Appointment[], id: string, status: Appointment["status"]): Appointment[] {
  return items.map((item) => item.id === id ? { ...item, status } : item);
}
export function getAdminMetrics(data: AdminDemoData) {
  return {
    appointments: data.appointments.length,
    customers: data.customers.filter((customer) => customer.status === "Activo").length,
    completed: data.appointments.filter((appointment) => appointment.status === "Completada").length,
    stamps: data.loyaltyAccounts.reduce((total, account) => total + account.stamps, 0),
    rewardsAvailable: data.loyaltyAccounts.filter((account) => account.status === "Recompensa disponible").length,
    validReferrals: data.referrals.filter((referral) => referral.status === "Validado").length,
    activeProducts: data.products.filter((product) => product.status === "Activo").length,
    activeServices: data.services.filter((service) => service.status === "Activo").length,
  };
}
export function validateServiceForm(input: Pick<Service, "name" | "category" | "description" | "price" | "duration">): string | null {
  if (!input.name.trim() || !input.category.trim()) return "Completa el nombre y la categoría.";
  if (!Number.isFinite(input.price) || input.price < 0 || input.price > 100000) return "Escribe un precio igual o mayor que cero.";
  if (!Number.isInteger(input.duration) || input.duration < 5 || input.duration > 480) return "La duración debe estar entre 5 y 480 minutos.";
  if (input.description.length > 280) return "La descripción no puede superar 280 caracteres.";
  return null;
}
export function validateProductForm(input: Pick<Product, "name" | "category" | "description" | "price">): string | null {
  if (!input.name.trim() || !input.category.trim()) return "Completa el nombre y la categoría.";
  if (!Number.isFinite(input.price) || input.price < 0 || input.price > 100000) return "Escribe un precio igual o mayor que cero.";
  if (input.description.length > 280) return "La descripción no puede superar 280 caracteres.";
  return null;
}
