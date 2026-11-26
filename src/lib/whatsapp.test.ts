import { describe, expect, it } from "vitest";
import { bookingMessage, formatPrice, productMessage, requestedTimes, serviceMessage, validateBooking, whatsappUrl } from "@/lib/whatsapp";
import { products, services } from "@/data/catalog";
import { barberConfig } from "@/config/business";

describe("commerce utilities", () => {
  it("formats the configured currency", () => expect(formatPrice(35)).toContain("35"));
  it("encodes WhatsApp text and uses the configured number", () => {
    const url = new URL(whatsappUrl("hola & adiós"));
    expect(url.origin + url.pathname).toBe(`https://wa.me/${barberConfig.contact.whatsapp}`);
    expect(url.searchParams.get("text")).toBe("hola & adiós");
  });
  it("uses catalog service and product data in messages", () => {
    const service = services[1];
    const serviceText = serviceMessage(service);
    expect(serviceText).toContain(barberConfig.brand.name);
    expect(serviceText).toContain(service.name);
    expect(serviceText).toContain(formatPrice(service.price));
    const product = products[0];
    const productText = productMessage(product, 2);
    expect(productText).toContain(barberConfig.brand.name);
    expect(productText).toContain(product.name);
    expect(productText).toContain("Cantidad: 2");
    expect(productText).toContain(formatPrice(product.price * 2));
  });
  it("validates bookings and creates the requested message", () => {
    const date = "2026-12-15";
    const request = { name: "Carlos", serviceId: "premium", barber: "Cualquiera disponible", date, time: "16:00", comments: "Corte moderno" };
    expect(validateBooking(request, new Date("2026-11-26T12:00:00"))).toBeNull();
    expect(validateBooking({ ...request, date: "2026-11-25" }, new Date("2026-11-26T12:00:00"))).toContain("hoy en adelante");
    expect(validateBooking({ ...request, date: "2026-11-29" }, new Date("2026-11-26T12:00:00"))).toContain(barberConfig.schedule.closedDaysLabel);
    const message = bookingMessage(request, services[2]);
    expect(message).toContain(barberConfig.brand.name);
    expect(message).toContain(services[2].name);
    expect(message).toContain(formatPrice(services[2].price));
    expect(message).toContain("Fecha: 15/12/2026");
    expect(decodeURIComponent(whatsappUrl(message))).toContain("Comentarios: Corte moderno");
  });
  it("offers the configured opening slots", () => {
    expect(requestedTimes()[0]).toBe(barberConfig.schedule.opensAt);
    expect(requestedTimes().at(-1)).toBe(barberConfig.schedule.closesAt);
    expect(requestedTimes()).toContain("16:00");
  });
});
