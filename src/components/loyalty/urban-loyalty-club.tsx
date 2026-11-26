"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Check, RotateCcw, Scissors, Sparkles } from "lucide-react";
import { barberConfig } from "@/config/business";
import { addStamp, canRedeem, createLoyaltyState, parseLoyaltyState, progressMilestone, redeemReward, resetLoyalty, storageKeyFor, type LoyaltyState } from "@/lib/loyalty";

type CardTilt = { x: number; y: number; shineX: number; shineY: number };
function StampEmblem({ filled, final, index }: { filled: boolean; final: boolean; index: number }) {
  return <svg className="loyalty-stamp-svg" viewBox="0 0 64 64" aria-hidden="true"><circle className="stamp-outer" cx="32" cy="32" r="28" /><circle className="stamp-inner" cx="32" cy="32" r="23" />{filled ? <g className="stamp-mark"><path d="M19 26.5 41.5 39.5M18.5 38.5 41 25.5" /><circle cx="17.5" cy="25.5" r="4" /><circle cx="42.5" cy="40.5" r="4" /><circle cx="17.5" cy="39.5" r="4" /><circle cx="42.5" cy="24.5" r="4" /></g> : <text className="stamp-index" x="32" y="36" textAnchor="middle">{String(index + 1).padStart(2, "0")}</text>}{final && <path className="stamp-final-star" d="m32 5 1.7 4.5L38 11l-4.3 1.5L32 17l-1.7-4.5L26 11l4.3-1.5z" />}</svg>;
}
function LoyaltyCard({ state, total, activeStamp, tilt, onMove, onLeave, rewardLabel }: { state: LoyaltyState; total: number; activeStamp: number; tilt: CardTilt; onMove: (event: React.PointerEvent<HTMLDivElement>) => void; onLeave: () => void; rewardLabel: string }) {
  const progress = Math.round(state.stamps / total * 100);
  return <div className="loyalty-card-stage"><div className={`loyalty-card-v12 ${state.stamps === total ? "is-complete" : ""} ${state.redeemed ? "is-redeemed" : ""}`} onPointerMove={onMove} onPointerLeave={onLeave} style={{ "--tilt-x": `${tilt.x}deg`, "--tilt-y": `${tilt.y}deg`, "--shine-x": `${tilt.shineX}%`, "--shine-y": `${tilt.shineY}%` } as React.CSSProperties} aria-label={`Tarjeta demostrativa de ${state.memberName}: ${state.stamps} de ${total} sellos`}>
    <div className="loyalty-card-grain" /><div className="loyalty-card-top"><div className="loyalty-brand"><span className="loyalty-mark"><Scissors size={19} /></span><span>{barberConfig.brand.name.split(/\s+/)[0]}<small>LOYALTY CLUB</small></span></div><span className="demo-stamp">DEMO</span></div>
    <div className="loyalty-card-heading"><div><span className="card-overline">MEMBRESÍA DE</span><strong>{state.memberName}</strong></div><div className="member-id">MEMBER<br /><b>001 / DEMO</b></div></div>
    <div className="loyalty-stamp-grid" role="img" aria-label={`${state.stamps} sellos de ${total} completados`}>{Array.from({ length: total }, (_, index) => { const filled = index < state.stamps; const animating = index === activeStamp; const isFinal = index === total - 1; return <div key={index} className={`loyalty-stamp-slot ${filled ? "is-filled" : ""} ${animating ? "is-stamping" : ""} ${isFinal ? "is-final-slot" : ""}`}><span className="stamp-echo" /><StampEmblem filled={filled} final={isFinal} index={index} /></div>; })}</div>
    <div className="loyalty-card-progress"><div className="progress-label"><span>VISITAS DE DEMOSTRACIÓN</span><strong>{state.stamps}<small> / {total}</small></strong></div><div className="progress-track"><span style={{ width: `${progress}%` }} /></div></div>
    <div className="loyalty-card-reward"><span className="reward-seal"><Scissors size={16} /></span><span><small>AL COMPLETAR TU TARJETA</small><strong>{rewardLabel}</strong></span><Sparkles size={15} /></div><div className="loyalty-card-foot"><span>URBAN BARBER STUDIO</span><span>MEMBERSHIP · CONCEPTO</span></div><div className="loyalty-card-shine" aria-hidden="true" />
    {state.stamps === total && <div className="card-complete-ribbon">RECOMPENSA DESBLOQUEADA</div>}{state.redeemed && <div className="card-redeemed-overlay"><span><Check size={24} /> CANJE DE DEMOSTRACIÓN</span></div>}
  </div></div>;
}
function RewardTicket({ redeemed, onRedeem, canUse, total }: { redeemed: boolean; onRedeem: () => void; canUse: boolean; total: number }) {
  return <div className={`reward-ticket ${canUse ? "ticket-unlocked" : ""} ${redeemed ? "ticket-redeemed" : ""}`} aria-live="polite"><div className="ticket-stub"><Scissors size={17} /><span>ULC<br />001</span></div><div className="ticket-copy"><span className="ticket-eyebrow">{redeemed ? "ESTADO DE LA DEMO" : canUse ? "PREMIO DESBLOQUEADO" : "TU PRÓXIMO BENEFICIO"}</span><strong>{redeemed ? "RECOMPENSA CANJEADA" : barberConfig.loyaltyDemo.reward}</strong><small>{redeemed ? "Esta simulación ya fue marcada como canjeada." : canUse ? "Presenta este ticket conceptual en tu próxima visita." : "Completa el recorrido para descubrir tu recompensa."}</small></div>{canUse ? <button type="button" className="ticket-action" onClick={onRedeem} disabled={redeemed}>{redeemed ? <><Check size={15} /> CANJE SIMULADO</> : <>CANJEAR EN DEMO <span>↗</span></>}</button> : <span className="ticket-lock" aria-label="Recompensa bloqueada">{String(total).padStart(2, "0")}</span>}</div>;
}

export default function UrbanLoyaltyClub() {
  const total = barberConfig.loyaltyDemo.stampsTotal;
  const storageKey = storageKeyFor(barberConfig.brand.name);
  const [state, setState] = useState<LoyaltyState>(() => typeof window === "undefined"
    ? createLoyaltyState(0, barberConfig.loyaltyDemo.memberName)
    : parseLoyaltyState(window.localStorage.getItem(storageKey), total, barberConfig.loyaltyDemo.memberName));
  const [activeStamp, setActiveStamp] = useState(-1);
  const [celebration, setCelebration] = useState<"midpoint" | "anticipation" | "final" | "redeem" | null>(null);
  const [notice, setNotice] = useState("");
  const [tilt, setTilt] = useState<CardTilt>({ x: 0, y: 0, shineX: 50, shineY: 50 });
  const reduceMotion = useRef(false);
  const quickRun = useRef(false);
  const timers = useRef<number[]>([]);

  useEffect(() => { reduceMotion.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches; }, []);
  useEffect(() => {
    const activeTimers = timers.current;
    return () => activeTimers.forEach(window.clearTimeout);
  }, []);
  useEffect(() => {
    try { window.localStorage.setItem(storageKey, JSON.stringify(state)); }
    catch { /* The in-memory demo remains usable when storage is unavailable. */ }
  }, [state, storageKey]);
  const later = useCallback((callback: () => void, ms: number) => { const id = window.setTimeout(callback, reduceMotion.current ? 0 : ms); timers.current.push(id); }, []);

  const stampVisit = useCallback(() => {
    if (state.stamps >= total || state.redeemed || quickRun.current) return;
    quickRun.current = true;
    const next = addStamp(state, total); const index = next.stamps - 1;
    setActiveStamp(index); setState(next); setNotice(`Sello ${next.stamps} de ${total} añadido a la tarjeta de demostración.`);
    if (next.stamps === total) setCelebration("final"); else if (next.stamps === total - 1) setCelebration("anticipation"); else if (progressMilestone(next.stamps, total) === 5) setCelebration("midpoint");
    later(() => { setActiveStamp(-1); quickRun.current = false; }, 760);
    if (next.stamps === total || next.stamps === 5) later(() => setCelebration(null), next.stamps === total ? 4600 : 2400);
  }, [state, total, later]);
  const redeem = useCallback(() => { if (!canRedeem(state, total)) { setNotice("Completa primero los diez sellos de la tarjeta demostrativa."); return; } if (state.redeemed) { setNotice("Esta recompensa demostrativa ya fue canjeada."); return; } setState(redeemReward(state, total)); setCelebration("redeem"); setNotice("Canje de demostración registrado solo en este navegador."); later(() => setCelebration(null), 1800); }, [state, total, later]);
  const restart = useCallback(() => { setState(resetLoyalty(barberConfig.loyaltyDemo.memberName)); setActiveStamp(-1); setCelebration(null); quickRun.current = false; setNotice("Tarjeta demostrativa reiniciada en este navegador."); }, []);
  function handlePointer(event: React.PointerEvent<HTMLDivElement>) { if (event.pointerType !== "mouse" || reduceMotion.current) return; const rect = event.currentTarget.getBoundingClientRect(); const x = (event.clientX - rect.left) / rect.width; const y = (event.clientY - rect.top) / rect.height; setTilt({ x: (0.5 - y) * 6, y: (x - 0.5) * 8, shineX: x * 100, shineY: y * 100 }); }

  return <section id="club" className="club-section club-section-v12 section-pad">
    <div className="club-copy-v12"><p className="eyebrow"><span />MEMBRESÍA URBAN / 05</p><h2>UN BUEN ESTILO<br /><em>SE RECONOCE.</em></h2><p className="club-lead">Cada visita deja huella. Una tarjeta digital que transforma la constancia en un detalle especial.</p><div className="club-rule"><span>10</span><p>VISITAS<br /><b>10 SELLOS</b></p><i /><span className="rule-reward">01</span><p>RECOMPENSA<br /><b>{barberConfig.loyaltyDemo.reward}</b></p></div><div className="club-benefits"><span><b>01</b> Un sello por cada visita válida</span><span><b>02</b> Tu progreso siempre a la vista</span><span><b>03</b> Un beneficio al completar la tarjeta</span></div><div className="club-demo-note"><span className="demo-pulse" /> EXPERIENCIA INTERACTIVA · SOLO DEMOSTRACIÓN</div></div>
    <div className="club-experience"><div className="club-card-heading"><span>URBAN LOYALTY CLUB <i>— MEMBER EXPERIENCE</i></span><span>01 / 01</span></div><LoyaltyCard state={state} total={total} activeStamp={activeStamp} tilt={tilt} onMove={handlePointer} onLeave={() => setTilt({ x: 0, y: 0, shineX: 50, shineY: 50 })} rewardLabel={barberConfig.loyaltyDemo.reward} />
      <div className="club-progress-summary"><div><span>PROGRESO DE MEMBRESÍA</span><strong>{state.stamps}<small> / {total} SELLOS</small></strong></div><div className="club-progress-rail"><span style={{ width: `${Math.round(state.stamps / total * 100)}%` }} /></div><p>{state.stamps === total ? "Tu recompensa demostrativa está lista." : `Te ${total - state.stamps === 1 ? "falta" : "faltan"} ${total - state.stamps} ${total - state.stamps === 1 ? "visita" : "visitas"} para completar la tarjeta.`}</p></div>
      <div className="club-demo-controls"><button type="button" className="button button-primary stamp-visit-button" onClick={stampVisit} disabled={state.stamps >= total || state.redeemed || activeStamp >= 0}><span className="stamp-button-symbol"><Scissors size={17} /></span>{state.stamps >= total ? "TARJETA COMPLETA" : "SIMULAR UNA VISITA"}</button><button type="button" className="reset-demo-button" onClick={restart}><RotateCcw size={14} /> NUEVA TARJETA</button></div><p className="interaction-hint">Prueba la tarjeta · Cada toque añade un sello</p>
      <RewardTicket redeemed={state.redeemed} onRedeem={redeem} canUse={canRedeem(state, total) || state.redeemed} total={total} /><p className="club-disclaimer">Simulación local en este dispositivo. Sellos y recompensa sin validez comercial.</p>
    </div>
    <div className={`loyalty-celebration ${celebration ? `celebration-${celebration}` : ""}`} aria-hidden="true">{celebration === "midpoint" && <span className="celebration-message">MITAD DEL CAMINO <i>· VAS CON TODO</i></span>}{celebration === "anticipation" && <span className="celebration-message">UN ÚLTIMO SELLO <i>Y LO LOGRASTE</i></span>}{(celebration === "final" || celebration === "redeem") && <div className="confetti-burst">{Array.from({ length: 18 }, (_, i) => <i key={i} style={{ "--particle": i } as React.CSSProperties} />)}<span>{celebration === "final" ? "LA CONSTANCIA TIENE RECOMPENSA" : "UN BENEFICIO MENOS EN TU LISTA"}</span></div>}</div>
    <p className="sr-only" role="status" aria-live="polite">{notice}</p>
  </section>;
}
