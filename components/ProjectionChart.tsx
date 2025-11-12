"use client";

import type { ProjectionResult } from '../lib/types';

const palette = [
  '#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#14b8a6', '#f43f5e', '#22c55e', '#eab308'
];

interface Props {
  result: ProjectionResult | null;
  assetNamesById: Record<string, string>;
}

export default function ProjectionChart({ result, assetNamesById }: Props) {
  if (!result) return <div className="card">No projection yet.</div>;

  const { netWorth, assetSeries, ages } = result;
  const width = 900;
  const height = 320;
  const padding = { left: 56, right: 16, top: 16, bottom: 28 };

  const seriesList: { key: string; label: string; values: number[]; color: string; bold?: boolean }[] = [];
  const assetIds = Object.keys(assetSeries);
  assetIds.forEach((id, idx) => {
    seriesList.push({ key: `asset-${id}`, label: assetNamesById[id] ?? 'Asset', values: assetSeries[id], color: palette[idx % palette.length] });
  });
  seriesList.push({ key: 'net', label: 'Net worth', values: netWorth, color: '#0f172a', bold: true });

  const allValues = seriesList.flatMap((s) => s.values);
  const minY = Math.min(0, ...allValues);
  const maxY = Math.max(1, ...allValues);

  const ixToX = (i: number) => padding.left + (i / Math.max(1, ages.length - 1)) * (width - padding.left - padding.right);
  const valToY = (v: number) => padding.top + (1 - (v - minY) / Math.max(1e-9, maxY - minY)) * (height - padding.top - padding.bottom);

  const axisYValues = [minY, (minY + maxY) / 2, maxY];

  return (
    <div className="card">
      <div className="section-title">Projection</div>
      <svg width={width} height={height} role="img" aria-label="Projection chart">
        {/* axes */}
        <line x1={padding.left} y1={height - padding.bottom} x2={width - padding.right} y2={height - padding.bottom} stroke="#94a3b8" strokeWidth={1} />
        <line x1={padding.left} y1={padding.top} x2={padding.left} y2={height - padding.bottom} stroke="#94a3b8" strokeWidth={1} />

        {axisYValues.map((v, i) => (
          <g key={i}>
            <line x1={padding.left} x2={width - padding.right} y1={valToY(v)} y2={valToY(v)} stroke="#e2e8f0" />
            <text x={4} y={valToY(v)} dominantBaseline="middle" fill="#64748b" fontSize={12}>{formatCurrency(v)}</text>
          </g>
        ))}

        {/* x labels */}
        {ages.map((age, i) => (
          <text key={i} x={ixToX(i)} y={height - 6} textAnchor="middle" fill="#64748b" fontSize={12}>{age}</text>
        ))}

        {/* series */}
        {seriesList.map((s, idx) => (
          <polyline
            key={s.key}
            fill="none"
            stroke={s.color}
            strokeWidth={s.bold ? 3 : 2}
            points={s.values.map((v, i) => `${ixToX(i)},${valToY(v)}`).join(' ')}
            opacity={s.bold ? 1 : 0.9}
          />
        ))}

        {/* legend */}
        <g transform={`translate(${padding.left}, ${padding.top})`}>
          {seriesList.map((s, i) => (
            <g key={s.key} transform={`translate(${i * 160}, 0)`}>
              <rect width={12} height={12} fill={s.color} y={-10} />
              <text x={16} y={0} fontSize={12} fill="#334155">{s.label}</text>
            </g>
          ))}
        </g>
      </svg>
    </div>
  );
}

function formatCurrency(v: number): string {
  const sign = v < 0 ? '-' : '';
  const n = Math.abs(v);
  if (n >= 1_000_000) return `${sign}$${(n / 1_000_000).toFixed(1)}m`;
  if (n >= 1_000) return `${sign}$${(n / 1_000).toFixed(1)}k`;
  return `${sign}$${n.toFixed(0)}`;
}
