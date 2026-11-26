import Link from "next/link";
import { barberConfig } from "@/config/business";

export default function NotFound() { return <main className="not-found"><p className="eyebrow">{barberConfig.brand.name.toUpperCase()}</p><h1>ESTA PÁGINA<br /><i>NO EXISTE.</i></h1><Link href="/">VOLVER AL INICIO →</Link></main>; }
