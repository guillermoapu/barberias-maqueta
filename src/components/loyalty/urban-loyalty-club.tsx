"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight, Check, Scissors, Sparkles } from "lucide-react";
import { barberConfig } from "@/config/business";
import { nextMarketingStamp } from "@/lib/loyalty-marketing";

type CardTilt = { x: number; y: number; shineX: number; shineY: number };
function StampEmblem({ filled, final, index }: { filled: boolean; final: boolean; index: number }) {
  return <svg className="loyalty-stamp-svg" viewBox="0 0 64 64" aria-hidden="true"><circle className="stamp-outer" cx="32" cy="32" r="28" /><circle className="stamp-inner" cx="32" cy="32" r="23" />{filled ? <g className="stamp-mark"><path d="M19 26.5 41.5 39.5M18.5 38.5 41 25.5" /><circle cx="17.5" cy="25.5" r="4" /><circle cx="42.5" cy="40.5" r="4" /><circle cx="17.5" cy="39.5" r="4" /><circle cx="42.5" cy="24.5" r="4" /></g> : <text className="stamp-index" x="32" y="36" textAnchor="middle">{String(index + 1).padStart(2, "0")}</text>}{final && <path className="stamp-final-star" d="m32 5 1.7 4.5L38 11l-4.3 1.5L32 17l-1.7-4.5L26 11l4.3-1.5z" />}</svg>;
}
function LoyaltyCard({ stamps, total, activeStamp, tilt, onMove, onLeave, rewardLabel }: { stamps: number; total: number; activeStamp: number; tilt: CardTilt; onMove: (event: React.PointerEvent<HTMLDivElement>) => void; onLeave: () => void; rewardLabel: string }) {
  const progress = Math.round(stamps / total * 100);
  return <div className="loyalty-card-stage"><div className={`loyalty-card-v12 ${stamps === total ? "is-complete" : ""}`} role="group" aria-label={`Tarjeta de muestra de Urban Loyalty Club: ${stamps} de ${total} sellos`} onPointerMove={onMove} onPointerLeave={onLeave} style={{ "--tilt-x": `${tilt.x}deg`, "--tilt-y": `${tilt.y}deg`, "--shine-x": `${tilt.shineX}%`, "--shine-y": `${tilt.shineY}%` } as React.CSSProperties}>
    <div className="loyalty-card-grain" /><div className="loyalty-card-top"><div className="loyalty-brand"><span className="loyalty-mark"><Scissors size={19} /></span><span>{barberConfig.brand.name.split(/\s+/)[0]}<small>LOYALTY CLUB</small></span></div><span className="demo-stamp">DEMO</span></div>
    <div className="loyalty-card-heading"><div><span className="card-overline">TARJETA DE MEMBRESÍA</span><strong>EL ESTILO SUMA.</strong></div><div className="member-id">PROGRESO<br /><b>{String(stamps).padStart(2, "0")} / {total}</b></div></div>
    <div className="loyalty-stamp-grid" role="img" aria-label={`${stamps} de ${total} sellos ilustrativos completados`}>{Array.from({ length: total }, (_, index) => { const filled = index < stamps; const animating = index === activeStamp; const isFinal = index === total - 1; return <div key={index} className={`loyalty-stamp-slot ${filled ? "is-filled" : ""} ${animating ? "is-stamping" : ""} ${isFinal ? "is-final-slot" : ""}`}><span className="stamp-echo" /><StampEmblem filled={filled} final={isFinal} index={index} /></div>; })}</div>
    <div className="loyalty-card-progress"><div className="progress-label"><span>VISITAS QUE DEJAN HUELLA</span><strong>{stamps}<small> / {total}</small></strong></div><div className="progress-track"><span style={{ width: `${progress}%` }} /></div></div>
    <div className="loyalty-card-reward"><span className="reward-seal"><Scissors size={16} /></span><span><small>AL COMPLETAR TU TARJETA</small><strong>{rewardLabel}</strong></span><Sparkles size={15} /></div><div className="loyalty-card-foot"><span>URBAN BARBER STUDIO</span><span>MEMBERSHIP · CONCEPTO</span></div><div className="loyalty-card-shine" aria-hidden="true" />
    {stamps === total && <div className="card-complete-ribbon">RECOMPENSA DESBLOQUEADA</div>}
  </div></div>;
}
function RewardTicket({ unlocked, total }: { unlocked: boolean; total: number }) {
  return <div className={`reward-ticket marketing-reward-ticket ${unlocked ? "ticket-unlocked" : ""}`}><div className="ticket-stub"><Scissors size={17} /><span>ULC<br />DEMO</span></div><div className="ticket-copy"><span className="ticket-eyebrow">{unlocked ? "EL RECORRIDO COMPLETADO" : "TU PRÓXIMO BENEFICIO"}</span><strong>{barberConfig.loyaltyDemo.reward}</strong><small>{unlocked ? "Una recompensa ilustrativa dentro de esta experiencia." : `Completa ${total} visitas válidas para descubrir la recompensa.`}</small></div><span className="ticket-lock" aria-label={unlocked ? "Recompensa ilustrativa" : "Meta de sellos"}>{unlocked ? <Check size={16} /> : String(total).padStart(2, "0")}</span></div>;
}

export default function UrbanLoyaltyClub({ onJoin }: { onJoin: () => void }) {
  const total = barberConfig.loyaltyDemo.stampsTotal;
  const [stamps, setStamps] = useState(Math.min(6, total));
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(true);
  const [activeStamp, setActiveStamp] = useState(-1);
  const [celebration, setCelebration] = useState<"midpoint" | "anticipation" | "final" | null>(null);
  const [notice, setNotice] = useState("");
  const [tilt, setTilt] = useState<CardTilt>({ x: 0, y: 0, shineX: 50, shineY: 50 });
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = () => setPrefersReducedMotion(media.matches);
    updatePreference();
    media.addEventListener("change", updatePreference);
    return () => media.removeEventListener("change", updatePreference);
  }, []);
  useEffect(() => {
    if (prefersReducedMotion || total < 2) return;
    let timer: number;
    let activeTimer: number;
    let current = Math.min(6, total - 1);
    const advance = () => {
      if (current >= total) {
        setCelebration("final");
        setNotice(`${total} sellos ilustrativos. La recompensa se muestra como parte de la demostración.`);
        timer = window.setTimeout(() => {
          current = 1;
          setStamps(current);
          setActiveStamp(0);
          setCelebration(null);
          setNotice("La tarjeta de demostración inició un nuevo recorrido visual.");
          activeTimer = window.setTimeout(() => setActiveStamp(-1), 650);
          timer = window.setTimeout(advance, 1450);
        }, 4200);
        return;
      }
      current = nextMarketingStamp(current, total);
      setStamps(current);
      setActiveStamp(current - 1);
      setNotice(`${current} de ${total} sellos ilustrativos.`);
      setCelebration(current === 5 ? "midpoint" : current === total - 1 ? "anticipation" : null);
      activeTimer = window.setTimeout(() => setActiveStamp(-1), 650);
      timer = window.setTimeout(advance, 1450);
    };
    timer = window.setTimeout(advance, 1300);
    return () => { window.clearTimeout(timer); window.clearTimeout(activeTimer); };
  }, [prefersReducedMotion, total]);
  function handlePointer(event: React.PointerEvent<HTMLDivElement>) { if (event.pointerType !== "mouse" || prefersReducedMotion) return; const rect = event.currentTarget.getBoundingClientRect(); const x = (event.clientX - rect.left) / rect.width; const y = (event.clientY - rect.top) / rect.height; setTilt({ x: (0.5 - y) * 6, y: (x - 0.5) * 8, shineX: x * 100, shineY: y * 100 }); }

  return <section id="club" className="club-section club-section-v12 section-pad">
    <div className="club-copy-v12"><p className="eyebrow"><span />MEMBRESÍA URBAN / 05</p><h2>UN BUEN ESTILO<br /><em>SE RECONOCE.</em></h2><p className="club-lead">Cada visita deja huella. Una tarjeta digital que transforma la constancia en un detalle especial.</p><div className="club-rule"><span>{String(total).padStart(2, "0")}</span><p>VISITAS<br /><b>{total} SELLOS</b></p><i /><span className="rule-reward">01</span><p>RECOMPENSA<br /><b>{barberConfig.loyaltyDemo.reward}</b></p></div><div className="club-benefits"><span><b>01</b> Un sello por cada visita válida</span><span><b>02</b> Completa tu tarjeta y recibe un corte gratis</span><span><b>03</b> Beneficios extra al recomendar amigos</span></div><button type="button" className="button button-primary club-join-cta" onClick={onJoin}>UNIRME AL CLUB <ArrowUpRight size={16} /></button><p className="club-demo-note"><span className="demo-pulse" /> DEMOSTRACIÓN VISUAL · EL PROGRESO NO SE GUARDA</p></div>
    <div className="club-experience"><div className="club-card-heading"><span>URBAN LOYALTY CLUB <i>— TARJETA DE MEMBRESÍA</i></span><span>DEMO</span></div><div id="club-card" className="club-card-marketing" aria-label="Tarjeta demostrativa del Urban Loyalty Club"><LoyaltyCard stamps={stamps} total={total} activeStamp={activeStamp} tilt={tilt} onMove={handlePointer} onLeave={() => setTilt({ x: 0, y: 0, shineX: 50, shineY: 50 })} rewardLabel={barberConfig.loyaltyDemo.reward} />
      <div className="club-progress-summary"><div><span>PROGRESO ILUSTRATIVO</span><strong>{stamps}<small> / {total} SELLOS</small></strong></div><div className="club-progress-rail"><span style={{ width: `${Math.round(stamps / total * 100)}%` }} /></div><p>{stamps === total ? "La constancia tiene recompensa." : "Un sello por cada visita válida."}</p></div>
      <RewardTicket unlocked={stamps === total} total={total} /><p className="club-disclaimer">Tarjeta y progreso de demostración. La membresía real se configura para cada barbería.</p></div>
    </div>
    <div className={`loyalty-celebration ${celebration ? `celebration-${celebration}` : ""}`} aria-hidden="true">{celebration === "midpoint" && <span className="celebration-message">MITAD DEL CAMINO <i>· VAS CON TODO</i></span>}{celebration === "anticipation" && <span className="celebration-message">UN ÚLTIMO SELLO <i>Y LO LOGRASTE</i></span>}{celebration === "final" && <div className="confetti-burst">{Array.from({ length: 18 }, (_, i) => <i key={i} style={{ "--particle": i } as React.CSSProperties} />)}<span>LA CONSTANCIA TIENE RECOMPENSA</span></div>}</div>
    <p className="sr-only" role="status" aria-live="polite">{notice}</p>
  </section>;
}
