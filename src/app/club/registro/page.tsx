import type { Metadata } from "next";
import { MemberRegistration } from "@/components/club/member-experience";

export const metadata: Metadata = { title: "Crear membresía demo | Urban Loyalty Club", robots: { index: false, follow: false } };
export default function RegistrationPage() { return <MemberRegistration />; }
