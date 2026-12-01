import type { Metadata } from "next";
import { MemberAccess } from "@/components/club/member-experience";

export const metadata: Metadata = { title: "Acceso demo | Urban Loyalty Club", robots: { index: false, follow: false } };
export default function AccessPage() { return <MemberAccess />; }
