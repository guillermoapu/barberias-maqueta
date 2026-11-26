export const barberConfig = {
  brand: { name: "Urban Barber Studio", tagline: "El estilo no se improvisa", description: "Cortes precisos, carácter auténtico y una experiencia de barbería hecha para quienes marcan su propio estilo." },
  locale: "es-PE", currency: "PEN", timezone: "America/Lima",
  contact: { whatsapp: "51973342713", displayPhone: "+51 973 342 713", address: "Dirección de demostración — personalizable para cada barbería", mapUrl: "https://maps.google.com/?q=barberia", marketLabel: "LIMA, PERÚ" },
  theme: { primary: "#101113", surface: "#191B1E", elevated: "#24272B", text: "#F5F2ED", muted: "#A6A7AA", accent: "#D65A3A", border: "#33363A" },
  hours: [{ days: "Lunes — Sábado", time: "10:00 — 20:00" }, { days: "Domingo", time: "Cerrado" }],
  schedule: { opensAt: "10:00", closesAt: "20:00", intervalMinutes: 30, closedWeekdays: [0], closedDaysLabel: "domingo", bookingSummary: "Lunes a sábado · 10:00 — 20:00" },
  loyaltyDemo: { memberName: "Mateo R.", stampsEarned: 6, stampsTotal: 10, reward: "1 corte de recompensa", disclaimer: "Tarjeta conceptual. Sellos y recompensa sin validez comercial." },
  referralDemo: { code: "URBAN-DEMO01", disclaimer: "Código ilustrativo, no válido para obtener recompensas.", steps: ["Comparte tu código", "Tu amigo lo presenta", "Servicio validado por el equipo", "Sello adicional ilustrativo"] },
  features: { services: true, products: true, bookings: true, loyaltyDemo: true, referralsDemo: true },
  socials: [] as { label: string; url: string }[],
} as const;
