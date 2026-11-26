import { barberConfig } from "@/config/business";
import type { Product, Service } from "@/types";

export function formatPrice(amount: number, locale = barberConfig.locale, currency = barberConfig.currency): string {
  return new Intl.NumberFormat(locale, { style: "currency", currency, maximumFractionDigits: 0 }).format(amount);
}
export function whatsappUrl(message: string): string {
  return `https://wa.me/${barberConfig.contact.whatsapp}?text=${encodeURIComponent(message)}`;
}
export function serviceMessage(service: Service): string {
  return `Hola, quiero solicitar una cita en ${barberConfig.brand.name}.\n\nServicio: ${service.name}\nPrecio referencial: ${formatPrice(service.price)}\n\n¿Me pueden confirmar disponibilidad?`;
}
export function productMessage(product: Product, quantity: number): string {
  return `Hola, quisiera consultar en ${barberConfig.brand.name}.\n\nProducto: ${product.name}\nCantidad: ${quantity}\nPrecio referencial: ${formatPrice(product.price * quantity)}\n\n¿Me confirman disponibilidad?`;
}
export interface BookingRequest { name: string; serviceId: string; barber: string; date: string; time: string; comments?: string; }
export function requestedTimes(): string[] {
  const { opensAt, closesAt, intervalMinutes } = barberConfig.schedule;
  const [openHour, openMinute] = opensAt.split(":").map(Number);
  const [closeHour, closeMinute] = closesAt.split(":").map(Number);
  const start = openHour * 60 + openMinute;
  const end = closeHour * 60 + closeMinute;
  const times: string[] = [];
  for (let minute = start; minute <= end; minute += intervalMinutes) {
    times.push(`${String(Math.floor(minute / 60)).padStart(2, "0")}:${String(minute % 60).padStart(2, "0")}`);
  }
  return times;
}
export function validateBooking(data: BookingRequest, today = new Date()): string | null {
  if (!data.name.trim() || !data.serviceId || !data.barber || !data.date || !data.time) return "Completa los campos obligatorios para solicitar tu cita.";
  const chosen = new Date(`${data.date}T00:00:00`);
  const current = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  if (Number.isNaN(chosen.getTime()) || chosen < current) return "Elige una fecha de hoy en adelante.";
  const weekday = chosen.getDay();
  if ((barberConfig.schedule.closedWeekdays as readonly number[]).includes(weekday)) return `El negocio está cerrado los ${barberConfig.schedule.closedDaysLabel}. Elige otro día.`;
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(data.time)) return "Selecciona una hora válida.";
  if (!requestedTimes().includes(data.time)) return `El horario de atención es de ${barberConfig.schedule.opensAt} a ${barberConfig.schedule.closesAt}.`;
  return null;
}
export function bookingMessage(data: BookingRequest, service: Service): string {
  const [year, month, day] = data.date.split("-");
  return `Hola, quiero solicitar una cita en ${barberConfig.brand.name}.\n\nNombre: ${data.name.trim()}\nServicio: ${service.name}\nPrecio referencial: ${formatPrice(service.price)}\nBarbero: ${data.barber}\nFecha: ${day}/${month}/${year}\nHora: ${data.time}${data.comments?.trim() ? `\nComentarios: ${data.comments.trim()}` : ""}\n\n¿Me pueden confirmar la disponibilidad?`;
}
