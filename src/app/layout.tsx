import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { barberConfig } from "@/config/business";
import { AdminDemoProvider } from "@/components/admin/demo-provider";
import "./globals.css";

const businessIsDemo = barberConfig.brand.name === "Urban Barber Studio";

export const metadata: Metadata = {
  title: `${barberConfig.brand.name} — ${barberConfig.brand.tagline}`,
  description: barberConfig.brand.description,
  applicationName: barberConfig.brand.name,
  icons: { icon: "/favicon.svg" },
  openGraph: { title: `${barberConfig.brand.name} — ${barberConfig.brand.tagline}`, description: barberConfig.brand.description, type: "website", locale: barberConfig.locale.replace("-", "_") },
  robots: businessIsDemo ? { index: false, follow: false } : { index: true, follow: true },
};

const themeStyle = {
  "--bg": barberConfig.theme.primary,
  "--surface": barberConfig.theme.surface,
  "--raised": barberConfig.theme.elevated,
  "--text": barberConfig.theme.text,
  "--muted": barberConfig.theme.muted,
  "--accent": barberConfig.theme.accent,
  "--border": barberConfig.theme.border,
} as CSSProperties;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang={barberConfig.locale} data-scroll-behavior="smooth"><body style={themeStyle}><AdminDemoProvider>{children}</AdminDemoProvider></body></html>;
}
