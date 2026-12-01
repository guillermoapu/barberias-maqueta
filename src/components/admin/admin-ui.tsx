"use client";

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { ArrowDown, ArrowUp, ArrowUpRight, Check, ChevronDown, MoreHorizontal, Search, X, type LucideIcon } from "lucide-react";

export function StatusBadge({ status }: { status: string }) {
  const className = status === "Confirmada" || status === "Completada" || status === "Activo" || status === "Activa" || status === "Validado" || status === "Disponible" ? "success" : status === "Pendiente" || status === "Bajo stock" || status === "Recompensa disponible" || status === "En curso" ? "warning" : status === "Inactivo" || status === "Cancelada" || status === "Rechazado" || status === "Agotado" ? "danger" : "neutral";
  return <span className={`admin-status-badge status-${className}`}><i />{status}</span>;
}

export function MetricCard({ label, value, detail, trend, icon: Icon, tone = "default" }: { label: string; value: ReactNode; detail: string; trend?: string; icon: LucideIcon; tone?: string }) {
  return <article className={`admin-metric-card metric-${tone}`}><div className="metric-card-top"><span>{label}</span><span className="metric-icon"><Icon size={18} strokeWidth={1.7} /></span></div><strong className="metric-value">{value}</strong><div className="metric-card-bottom"><span>{detail}</span>{trend && <span className="metric-trend"><ArrowUp size={12} />{trend}</span>}</div></article>;
}

export function SearchField({ value, onChange, placeholder = "Buscar...", label = "Buscar" }: { value: string; onChange: (value: string) => void; placeholder?: string; label?: string }) {
  return <label className="admin-search"><Search size={16} /><span className="sr-only">{label}</span><input value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} /></label>;
}

export function FilterSelect({ label, value, options, onChange }: { label: string; value: string; options: string[]; onChange: (value: string) => void }) {
  return <label className="admin-filter-select"><span className="sr-only">{label}</span><select value={value} onChange={(event) => onChange(event.target.value)}>{options.map((option) => <option key={option}>{option}</option>)}</select><ChevronDown size={14} /></label>;
}

export function DataTable({ children, headers }: { children: ReactNode; headers: string[]; empty?: string }) {
  return <div className="admin-table-wrap"><table className="admin-table"><thead><tr>{headers.map((header) => <th key={header} scope="col">{header}</th>)}</tr></thead><tbody>{children}</tbody></table></div>;
}
export function EmptyRow({ columns, message }: { columns: number; message: string }) { return <tr><td colSpan={columns}><div className="admin-empty-row">{message}</div></td></tr>; }

export function Modal({ open, onClose, title, eyebrow = "DEMO · CAMBIO TEMPORAL", children, onSubmit, submitLabel = "GUARDAR CAMBIOS", busy = false }: { open: boolean; onClose: () => void; title: string; eyebrow?: string; children: ReactNode; onSubmit?: (event: FormEvent<HTMLFormElement>) => void; submitLabel?: string; busy?: boolean }) {
  const closeRef = useRef(onClose);
  useEffect(() => { closeRef.current = onClose; }, [onClose]);
  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") closeRef.current(); };
    document.addEventListener("keydown", onKey);
    const id = window.setTimeout(() => document.querySelector<HTMLElement>(".admin-modal input, .admin-modal select, .admin-modal button")?.focus(), 0);
    return () => { document.removeEventListener("keydown", onKey); window.clearTimeout(id); previous?.focus(); };
  }, [open]);
  if (!open) return null;
  const content = <><div className="admin-modal-head"><div><span>{eyebrow}</span><h2 id="admin-modal-title">{title}</h2></div><button type="button" className="admin-icon-action" onClick={onClose} aria-label="Cerrar ventana"><X size={18} /></button></div>{children}<div className="admin-modal-actions"><button className="admin-button admin-button-quiet" type="button" onClick={onClose}>CERRAR</button></div></>;
  return <div className="admin-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}><section className="admin-modal" role="dialog" aria-modal="true" aria-labelledby="admin-modal-title" onMouseDown={(event) => event.stopPropagation()}>{onSubmit ? <form onSubmit={onSubmit} noValidate><div className="admin-modal-head"><div><span>{eyebrow}</span><h2 id="admin-modal-title">{title}</h2></div><button type="button" className="admin-icon-action" onClick={onClose} aria-label="Cerrar ventana"><X size={18} /></button></div>{children}<div className="admin-modal-actions"><button className="admin-button admin-button-quiet" type="button" onClick={onClose}>CANCELAR</button><button className="admin-button admin-button-primary" type="submit" disabled={busy}>{submitLabel}<ArrowUpRight size={15} /></button></div></form> : <div>{content}</div>}</section></div>;
}

export function ConfirmDialog({ open, title, description, onClose, onConfirm, confirmLabel = "CONFIRMAR" }: { open: boolean; title: string; description: string; onClose: () => void; onConfirm: () => void; confirmLabel?: string }) {
  return <Modal open={open} onClose={onClose} title={title} eyebrow="CONFIRMACIÓN · DEMO" submitLabel={confirmLabel} onSubmit={(event) => { event.preventDefault(); onConfirm(); }}>{<p className="admin-confirm-copy">{description}</p>}</Modal>;
}

export function ProgressBar({ value, max, label }: { value: number; max: number; label: string }) { const progress = max > 0 ? Math.max(0, Math.min(100, value / max * 100)) : 0; return <div className="admin-progress" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={Math.min(value, max)}><span style={{ width: `${progress}%` }} /></div>; }

export function SegmentedControl({ value, options, onChange, label }: { value: string; options: string[]; onChange: (value: string) => void; label: string }) {
  return <div className="admin-segmented" role="group" aria-label={label}>{options.map((option) => <button type="button" key={option} onClick={() => onChange(option)} className={value === option ? "is-active" : ""} aria-pressed={value === option}>{option}</button>)}</div>;
}

export function Field({ label, children, hint, className = "" }: { label: string; children: ReactNode; hint?: string; className?: string }) { return <label className={`admin-field ${className}`}><span>{label}</span>{children}{hint && <small>{hint}</small>}</label>; }

export function PaginationHint({ current, total }: { current: number; total: number }) { return <div className="admin-pagination"><span>Mostrando <b>{current}</b> de <b>{total}</b> registros demo</span><span><button type="button" aria-label="Página anterior" disabled><ArrowDown size={13} /></button><b>01</b><button type="button" aria-label="Página siguiente" disabled><ArrowDown size={13} /></button></span></div>; }

export function MoreButton({ label = "Más acciones" }: { label?: string }) { const [open, setOpen] = useState(false); return <div className="admin-more-menu"><button type="button" className="admin-icon-action" aria-label={label} aria-expanded={open} onClick={() => setOpen((value) => !value)}><MoreHorizontal size={18} /></button>{open && <div className="admin-more-popover" role="menu"><span>Acciones disponibles<br />en esta demo</span><button type="button" onClick={() => setOpen(false)} role="menuitem">Cerrar <Check size={13} /></button></div>}</div>; }
