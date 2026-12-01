"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { Activity, ArrowLeft, ArrowUpRight, CalendarDays, ChartNoAxesCombined, Check, ChevronRight, CircleHelp, Command, Menu, Package, PanelLeftClose, PanelLeftOpen, Scissors, Settings2, ShieldCheck, Sparkles, Users, UserRoundCog, X, RotateCcw, Gift, type LucideIcon } from "lucide-react";
import { barberConfig } from "@/config/business";
import { useAdminDemo } from "@/components/admin/demo-provider";

type NavItem = { label: string; href: string; icon: LucideIcon };
const navGroups: { label: string; items: NavItem[] }[] = [
  { label: "GENERAL", items: [{ label: "Resumen", href: "/admin", icon: ChartNoAxesCombined }, { label: "Citas", href: "/admin/appointments", icon: CalendarDays }, { label: "Clientes", href: "/admin/customers", icon: Users }] },
  { label: "NEGOCIO", items: [{ label: "Servicios", href: "/admin/services", icon: Scissors }, { label: "Productos", href: "/admin/products", icon: Package }, { label: "Barberos", href: "/admin/barbers", icon: UserRoundCog }] },
  { label: "COMUNIDAD", items: [{ label: "Fidelización", href: "/admin/loyalty", icon: Sparkles }, { label: "Referidos", href: "/admin/referrals", icon: Gift }, { label: "Estadísticas", href: "/admin/analytics", icon: Activity }] },
  { label: "PREFERENCIAS", items: [{ label: "Configuración", href: "/admin/settings", icon: Settings2 }] },
];
const pageTitles: Record<string, string> = { "/admin": "Resumen", "/admin/appointments": "Citas", "/admin/services": "Servicios", "/admin/products": "Productos", "/admin/customers": "Clientes", "/admin/barbers": "Barberos", "/admin/loyalty": "Fidelización", "/admin/referrals": "Referidos", "/admin/analytics": "Estadísticas", "/admin/settings": "Configuración" };

function Sidebar({ mobileOpen, onClose, collapsed, onCollapse }: { mobileOpen: boolean; onClose: () => void; collapsed: boolean; onCollapse: () => void }) {
  const pathname = usePathname();
  return <><div className={`admin-sidebar-backdrop ${mobileOpen ? "is-open" : ""}`} onClick={onClose} aria-hidden="true" /><aside id="admin-sidebar" className={`admin-sidebar ${mobileOpen ? "is-open" : ""} ${collapsed ? "is-collapsed" : ""}`} aria-label="Navegación de administración">
    <div className="admin-brand"><Link className="admin-mark" href="/admin" aria-label="Urban Barber Admin"><Scissors size={19} /></Link><div className="admin-brand-copy"><strong>URBAN<span>BARBER</span></strong><small>STUDIO / ADMIN</small></div><button className="admin-close-mobile" type="button" aria-label="Cerrar navegación" onClick={onClose}><X size={18} /></button></div>
    <div className="admin-workspace"><div className="workspace-monogram">U</div><div className="workspace-copy"><strong>{barberConfig.brand.name}</strong><small>WORKSPACE · DEMO</small></div><ChevronRight size={14} /></div>
    <nav className="admin-navigation">{navGroups.map((group) => <div className="admin-nav-group" key={group.label}><span className="admin-nav-caption">{group.label}</span>{group.items.map(({ label, href, icon: Icon }) => { const active = pathname === href || (href !== "/admin" && pathname.startsWith(`${href}/`)); return <Link key={href} href={href} className={`admin-nav-link ${active ? "is-active" : ""}`} aria-current={active ? "page" : undefined} title={collapsed ? label : undefined} onClick={onClose}><Icon size={17} strokeWidth={1.8} /><span>{label}</span>{active && <i />}</Link>; })}</div>)}</nav>
    <div className="admin-sidebar-bottom"><div className="sidebar-help-icon"><CircleHelp size={17} /></div><div className="sidebar-help-copy"><strong>¿Necesitas ayuda?</strong><small>Explora la experiencia</small></div><ArrowUpRight size={14} /></div>
    <Link className="admin-public-link" href="/"><ArrowLeft size={16} /><span>VER PÁGINA WEB</span><ArrowUpRight size={13} /></Link>
    <button type="button" className="admin-collapse-button" onClick={onCollapse} aria-label={collapsed ? "Expandir menú" : "Contraer menú"}>{collapsed ? <PanelLeftOpen size={16} /> : <PanelLeftClose size={16} />}<span>{collapsed ? "Expandir menú" : "Contraer menú"}</span></button>
  </aside></>;
}

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const { reset, toast, clearToast } = useAdminDemo();
  const title = pageTitles[pathname] ?? "Administración";
  useEffect(() => { if (!toast) return; const id = window.setTimeout(clearToast, 3000); return () => window.clearTimeout(id); }, [toast, clearToast]);
  return <div className={`admin-app ${collapsed ? "sidebar-collapsed" : ""}`}>
    <Sidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} collapsed={collapsed} onCollapse={() => setCollapsed((value) => !value)} />
    <div className="admin-main"><header className="admin-topbar"><button type="button" className="admin-mobile-toggle" aria-label="Abrir navegación" aria-expanded={mobileOpen} aria-controls="admin-sidebar" onClick={() => setMobileOpen(true)}><Menu size={20} /></button><div className="admin-breadcrumb"><span>ADMIN</span><ChevronRight size={13} /><strong>{title.toUpperCase()}</strong></div><div className="admin-topbar-right"><span className="admin-demo-chip"><i /> MODO DEMO</span><span className="admin-topbar-separator" /><div className="admin-profile"><div className="admin-avatar">U</div><div><strong>Admin demo</strong><small>PERFIL ILUSTRATIVO</small></div><ChevronRight size={14} /></div></div></header>
      <div className="admin-demo-banner"><span className="demo-banner-icon"><ShieldCheck size={15} /></span><span><strong>Entorno de demostración.</strong> Los cambios son temporales y no se guardan permanentemente.</span><button type="button" onClick={reset} aria-label="Reiniciar datos demostrativos"><RotateCcw size={13} /> REINICIAR DEMO</button></div>
      <main id="admin-content" className="admin-content" key={pathname}>{children}</main>
      <footer className="admin-footer"><span>URBAN BARBER ADMIN <b>·</b> EXPERIENCIA DEMOSTRATIVA</span><span>CONTROL YOUR CRAFT <Command size={12} /></span></footer>
    </div>
    {toast && <div className="admin-toast" role="status"><span><Check size={15} /></span>{toast}</div>}
  </div>;
}

export function AdminPageHeader({ eyebrow = "CONTROL YOUR CRAFT", title, description, actions }: { eyebrow?: string; title: ReactNode; description: string; actions?: ReactNode }) {
  return <div className="admin-page-header"><div><p className="admin-eyebrow"><i />{eyebrow}</p><h1>{title}</h1><p className="admin-page-description">{description}</p></div>{actions && <div className="admin-header-actions">{actions}</div>}</div>;
}

export function DemoPill({ children = "DEMO" }: { children?: ReactNode }) { return <span className="admin-demo-pill">{children}</span>; }
