import type { PropertyPurpose } from "@/lib/supabase/types";
import { MONTH_LABELS, shortValue } from "@/lib/priceTrend";

const W = 820;
const H = 270;
const L = 56;
const R = 110;
const T = 26;
const B = 34;

export function PriceTrendChart({
  trend,
  purpose,
}: {
  trend: number[];
  purpose: PropertyPurpose;
}) {
  const min = Math.min(...trend) * 0.985;
  const max = Math.max(...trend) * 1.01;
  const X = (i: number) => L + (i * (W - L - R)) / 11;
  const Y = (v: number) => T + (H - T - B) * (1 - (v - min) / (max - min));

  const points = trend.map((v, i) => `${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join(" ");
  const area =
    `M ${X(0)},${Y(trend[0]).toFixed(1)} ` +
    trend.map((v, i) => `L ${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join(" ") +
    ` L ${X(11)},${H - B} L ${X(0)},${H - B} Z`;

  const ticks = [0, 0.25, 0.5, 0.75, 1].map((f) => {
    const v = min + (max - min) * f;
    const y = Y(v).toFixed(1);
    return { y, label: shortValue(v, purpose) };
  });

  const lx = X(11).toFixed(1);
  const ly = Y(trend[11]).toFixed(1);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", height: "auto" }}>
      <defs>
        <linearGradient id="gfill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#D9A441" stopOpacity=".35" />
          <stop offset="1" stopColor="#D9A441" stopOpacity=".02" />
        </linearGradient>
      </defs>
      {ticks.map((t, i) => (
        <g key={i}>
          <line x1={L} y1={t.y} x2={W - R} y2={t.y} stroke="#E7E4DC" strokeDasharray="3 4" />
          <text x={L - 8} y={+t.y + 4} textAnchor="end" fontFamily="JetBrains Mono" fontSize="10" fill="#6B7280">
            {t.label}
          </text>
        </g>
      ))}
      <path d={area} fill="url(#gfill)" />
      <polyline points={points} fill="none" stroke="#D9A441" strokeWidth="2.6" strokeLinejoin="round" />
      <line x1={lx} y1={T} x2={lx} y2={H - B} stroke="#9aa1b0" strokeDasharray="2 4" />
      <circle cx={lx} cy={ly} r="5.5" fill="#101828" stroke="#fff" strokeWidth="2" />
      <text
        x={+lx + 10}
        y={Math.max(+ly - 10, 16)}
        fontFamily="Playfair Display"
        fontWeight="700"
        fontSize="13"
        fill="#101828"
      >
        This listing · {shortValue(trend[11], purpose)}
      </text>
      {MONTH_LABELS.map((m, i) => (
        <text
          key={m}
          x={X(i).toFixed(1)}
          y={H - 10}
          textAnchor="middle"
          fontFamily="JetBrains Mono"
          fontSize="10"
          fill="#6B7280"
        >
          {m}
        </text>
      ))}
    </svg>
  );
}
