import type { Metadata } from "next";
import { MemberHome } from "@/components/club/member-experience";

export const metadata: Metadata = { title: "Mi membresía demo | Urban Loyalty Club", robots: { index: false, follow: false } };
export default function ClubPage() { return <MemberHome />; }
