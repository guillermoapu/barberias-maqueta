export function ActivityChart({ data }: { data: { id: string; day: string; appointments: number; loyalty: number }[] }) {
  const width = 720; const height = 210; const left = 32; const right = 12; const top = 15; const bottom = 31;
  const max = Math.max(1, ...data.map((item) => item.appointments));
  const plotWidth = width - left - right; const plotHeight = height - top - bottom;
  const x = (index: number) => left + (data.length < 2 ? plotWidth / 2 : index * plotWidth / (data.length - 1));
  const y = (value: number) => top + plotHeight - value / max * plotHeight;
  const line = (key: "appointments" | "loyalty") => data.map((item, index) => `${index ? "L" : "M"}${x(index)},${y(item[key])}`).join(" ");
  return <div className="admin-chart" role="img" aria-label={`Gráfico de actividad semanal. ${data.map((item) => `${item.day}: ${item.appointments} citas demo, ${item.loyalty} sellos demo`).join(". ")}`}>
    <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" aria-hidden="true">
      {[0, 0.33, 0.66, 1].map((step) => <g key={step}><line x1={left} x2={width - right} y1={top + plotHeight * step} y2={top + plotHeight * step} className="chart-gridline" /><text x="0" y={top + plotHeight * step + 4} className="chart-axis-label">{Math.round(max * (1 - step))}</text></g>)}
      <path d={`${line("appointments")} L${x(data.length - 1)},${top + plotHeight} L${x(0)},${top + plotHeight} Z`} className="chart-fill" />
      <path d={line("appointments")} className="chart-line chart-line-main" />
      <path d={line("loyalty")} className="chart-line chart-line-secondary" />
      {data.map((item, index) => <g key={item.id}><circle cx={x(index)} cy={y(item.appointments)} r="3.5" className="chart-dot-main" /><circle cx={x(index)} cy={y(item.loyalty)} r="2.6" className="chart-dot-secondary" /><text x={x(index)} y={height - 6} textAnchor="middle" className="chart-day-label">{item.day}</text></g>)}
    </svg>
  </div>;
}

export function BarsChart({ data }: { data: { id: string; label: string; value: number; color?: "accent" | "muted" }[] }) {
  const max = Math.max(1, ...data.map((item) => item.value));
  return <div className="admin-bars-chart" role="img" aria-label={`Actividad por período: ${data.map((item) => `${item.label} ${item.value}`).join(", ")}`}>{data.map((item) => <div className="admin-bar-column" key={item.id}><span className={`admin-bar-value ${item.color ?? ""}`}>{item.value}</span><div className="admin-bar-track"><span className={item.color ?? ""} style={{ height: `${Math.max(4, item.value / max * 100)}%` }} /></div><small>{item.label}</small></div>)}</div>;
}

export function RevenueChart({ data, locale, currency }: { data: { id: string; label: string; services: number; products: number }[]; locale: string; currency: string }) {
  const width = 760; const height = 260; const left = 58; const right = 14; const top = 18; const bottom = 34;
  const max = Math.max(1, ...data.flatMap((item) => [item.services, item.products])); const plotWidth = width - left - right; const plotHeight = height - top - bottom;
  const x = (index: number) => left + (data.length < 2 ? plotWidth / 2 : index * plotWidth / (data.length - 1)); const y = (value: number) => top + plotHeight - value / max * plotHeight;
  const money = (value: number) => new Intl.NumberFormat(locale, { style: "currency", currency, maximumFractionDigits: 0 }).format(value);
  const seriesPath = (key: "services" | "products") => data.map((item, index) => `${index ? "L" : "M"}${x(index)},${y(item[key])}`).join(" ");
  return <div className="admin-chart revenue-chart" role="img" aria-label={`Evolución demostrativa de ingresos. ${data.map((item) => `${item.label}: servicios ${money(item.services)}, productos ${money(item.products)}`).join(". ")}`}><svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" aria-hidden="true">
    {[0, .33, .66, 1].map((step) => { const value = max * (1 - step); return <g key={step}><line x1={left} x2={width - right} y1={top + plotHeight * step} y2={top + plotHeight * step} className="chart-gridline" /><text x={left - 8} y={top + plotHeight * step + 4} textAnchor="end" className="chart-axis-label">{money(value)}</text></g>; })}
    {(["services", "products"] as const).map((key) => <g key={key}><path d={seriesPath(key)} className={`revenue-line revenue-${key}`} />{data.map((item, index) => <g key={`${key}-${item.id}`}><circle cx={x(index)} cy={y(item[key])} r="4" className={`revenue-point revenue-point-${key}`} /><title>{`${item.label} · ${key === "services" ? "Servicios" : "Productos"}: ${money(item[key])}`}</title></g>)}</g>)}
    {data.map((item, index) => <text key={item.id} x={x(index)} y={height - 8} textAnchor="middle" className="chart-day-label">{item.label}</text>)}
  </svg></div>;
}
