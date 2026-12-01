"use client";

import Link from "next/link";
import { ArrowRight, ArrowUpRight, CalendarDays, Clock3, Gift, Package, Scissors, Sparkles, Users, UserRoundPlus } from "lucide-react";
import { barberConfig } from "@/config/business";
import { AdminPageHeader, DemoPill } from "@/components/admin/admin-shell";
import { ActivityChart } from "@/components/admin/chart";
import { DataTable, EmptyRow, MetricCard, StatusBadge } from "@/components/admin/admin-ui";
import { activityEvents, weeklyActivity } from "@/data/admin/seed";
import { getAdminMetrics } from "@/lib/admin/utils";
import { useAdminDemo } from "@/components/admin/demo-provider";

const iconMap = { appointment: CalendarDays, customer: UserRoundPlus, service: Scissors, loyalty: Sparkles, product: Package };
const dateLabel = (date: string) => new Intl.DateTimeFormat("es-PE", { weekday: "short", day: "numeric", month: "short", timeZone: barberConfig.timezone }).format(new Date(`${date}T12:00:00`));

export default function AdminDashboard() {
  const { data } = useAdminDemo();
  const metrics = getAdminMetrics(data);
  const upcoming = data.appointments.filter((item) => item.status === "Pendiente" || item.status === "Confirmada").slice(0, 5);
  const cards = [
    { label: "Citas registradas", value: metrics.appointments, detail: `${data.appointments.filter((item) => item.status === "Pendiente").length} por confirmar en demo`, icon: CalendarDays },
    { label: "Clientes activos", value: metrics.customers, detail: "Perfiles ficticios", icon: Users },
    { label: "Servicios completados", value: metrics.completed, detail: "En registros de ejemplo", icon: Scissors },
    { label: "Sellos otorgados", value: metrics.stamps, detail: "Actividad simulada", icon: Sparkles, tone: "gold" },
    { label: "Recompensas listas", value: metrics.rewardsAvailable, detail: "Sin validez comercial", icon: Gift, tone: "accent" },
    { label: "Referidos válidos", value: metrics.validReferrals, detail: "Estados ilustrativos", icon: UserRoundPlus },
  ];
  return <>
    <AdminPageHeader eyebrow="CONTROL YOUR CRAFT · OVERVIEW" title={<>TU BARBERÍA,<br /><em>BAJO CONTROL.</em></>} description="Servicios, clientes y una experiencia mejor cuidada. Todo en un solo lugar." actions={<DemoPill>VISTA GENERAL · DEMO</DemoPill>} />
    <div className="admin-metrics-grid">{cards.map((card) => <MetricCard key={card.label} {...card} />)}</div>
    <div className="admin-dashboard-grid">
      <section className="admin-panel activity-panel"><div className="admin-panel-heading"><div><span className="admin-section-kicker">RITMO DE LA SEMANA</span><h2>Actividad del estudio</h2></div><div className="chart-legend"><span><i />Citas demo</span><span><i />Sellos demo</span></div></div><div className="chart-summary"><strong>Semana actual</strong><span>Volumen de ejemplo · sin datos de WhatsApp</span></div><ActivityChart data={weeklyActivity} /></section>
      <section className="admin-panel recent-panel"><div className="admin-panel-heading"><div><span className="admin-section-kicker">LO QUE SE MUEVE</span><h2>Actividad reciente</h2></div><span className="activity-live"><i /> DEMO</span></div><div className="activity-list">{activityEvents.map((event) => { const Icon = iconMap[event.kind]; return <div className="activity-item" key={event.id}><span className={`activity-icon activity-${event.kind}`}><Icon size={15} /></span><div><strong>{event.title}</strong><p>{event.detail}</p><small>{event.time}</small></div></div>; })}</div><Link className="admin-text-link" href="/admin/appointments">Ver agenda completa <ArrowRight size={14} /></Link></section>
    </div>
    <section className="admin-panel appointments-preview"><div className="admin-panel-heading"><div><span className="admin-section-kicker">AGENDA DEL ESTUDIO</span><h2>Próximas citas</h2></div><Link href="/admin/appointments" className="admin-button admin-button-quiet">ABRIR AGENDA <ArrowUpRight size={14} /></Link></div><p className="admin-panel-note"><Clock3 size={14} /> Registros ficticios para visualizar el flujo. Ninguna solicitud web se sincroniza con esta agenda.</p><DataTable headers={["CLIENTE", "SERVICIO", "BARBERO", "FECHA / HORA", "ESTADO"]}>{upcoming.length ? upcoming.map((item) => <tr key={item.id}><td><span className="table-primary">{item.customer}</span><small className="table-secondary">{item.id}</small></td><td>{item.service}</td><td>{item.barber}</td><td>{dateLabel(item.date)} · {item.time}</td><td><StatusBadge status={item.status} /></td></tr>) : <EmptyRow columns={5} message="No hay citas próximas en este estado demo." />}</DataTable></section>
    <div className="admin-quick-grid"><Link href="/admin/services"><span><Scissors size={17} /></span><div><strong>Actualizar el menú</strong><small>{metrics.activeServices} servicios activos en el catálogo demo</small></div><ArrowUpRight size={16} /></Link><Link href="/admin/products"><span><Package size={17} /></span><div><strong>Revisar productos</strong><small>{metrics.activeProducts} artículos disponibles en esta vista</small></div><ArrowUpRight size={16} /></Link><Link href="/admin/loyalty"><span><Sparkles size={17} /></span><div><strong>Club de fidelización</strong><small>10 sellos · 1 corte conceptual</small></div><ArrowUpRight size={16} /></Link></div>
  </>;
}
