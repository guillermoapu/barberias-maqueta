"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowDown, ArrowUpRight, Check, Scissors, X } from "lucide-react";
import { barberConfig } from "@/config/business";

type ClubEntryModalProps = {
  open: boolean;
  onClose: () => void;
  onViewBenefits: () => void;
};

const benefits = [
  "Acumula un sello por cada visita válida.",
  `Completa tu tarjeta y recibe ${barberConfig.loyaltyDemo.reward.toLowerCase()}.`,
  "Descubre beneficios extra al recomendar amigos.",
];

export default function ClubEntryModal({ open, onClose, onViewBenefits }: ClubEntryModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      className="club-entry-dialog"
      aria-labelledby="club-entry-title"
      aria-describedby="club-entry-description"
      onClose={onClose}
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}
    >
      <div className="club-entry-panel">
        <button className="club-entry-close" type="button" onClick={onClose} aria-label="Cerrar invitación al club">
          <X size={19} />
        </button>
        <div className="club-entry-art" aria-hidden="true">
          <div className="club-entry-card">
            <span className="club-entry-card-brand"><Scissors size={17} /> URBAN <small>LOYALTY CLUB</small></span>
            <span className="club-entry-card-progress">10 <small>SELLOS</small></span>
            <span className="club-entry-stamps">{Array.from({ length: 10 }, (_, index) => <i key={index} className={index < 6 ? "is-filled" : ""} />)}</span>
            <span className="club-entry-card-reward">1 CORTE GRATIS</span>
          </div>
        </div>
        <p className="club-entry-eyebrow"><span /> UN ESTILO QUE RECOMPENSA</p>
        <h2 id="club-entry-title">ÚNETE AL<br /><em>URBAN LOYALTY CLUB.</em></h2>
        <p id="club-entry-description" className="club-entry-copy">Cada visita te acerca a una recompensa exclusiva.</p>
        <ul className="club-entry-benefits">
          {benefits.map((benefit) => <li key={benefit}><Check size={15} />{benefit}</li>)}
        </ul>
        <p className="club-entry-demo-note">Experiencia de demostración. El registro y la tarjeta real se habilitan al configurar cada barbería.</p>
        <div className="club-entry-actions">
          <Link className="button button-primary" href="/club/registro" onClick={onClose}>QUIERO UNIRME <ArrowUpRight size={16} /></Link>
          <button className="button button-outline" type="button" onClick={onViewBenefits}>VER BENEFICIOS <ArrowDown size={15} /></button>
        </div>
        <button className="club-entry-member-link" type="button" onClick={onViewBenefits}>¿YA ERES MIEMBRO? VER MI TARJETA</button>
        <button className="club-entry-dismiss" type="button" onClick={onClose}>AHORA NO</button>
      </div>
    </dialog>
  );
}
