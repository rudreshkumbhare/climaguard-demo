import React from 'react';
import type { RiskDetail } from '../types';
import { IconArrowUp } from './Icons';

interface ThreatGaugeProps {
  risk?: RiskDetail;
}

const getSeverityPalette = (lvl: string) => {
  switch (lvl.toLowerCase()) {
    case 'severe':
      return { color: 'var(--color-severe)', tint: 'var(--color-severe-tint)' };
    case 'high':
      return { color: 'var(--color-high)', tint: 'var(--color-high-tint)' };
    case 'moderate':
      return { color: 'var(--color-moderate)', tint: 'var(--color-moderate-tint)' };
    default:
      return { color: 'var(--color-low)', tint: 'var(--color-low-tint)' };
  }
};

export const ThreatGauge: React.FC<ThreatGaugeProps> = ({ risk }) => {
  const level = risk?.level || 'Low';
  const compound = risk ? Math.min(100, Math.max(0, Math.round(risk.compound * 100))) : 0;
  const baseline = risk ? Math.min(100, Math.max(0, Math.round(risk.baseline * 100))) : 0;
  const ptsDiff = Math.max(0, compound - baseline);
  const { color, tint } = getSeverityPalette(level);

  return (
    <div className="shrink-0">
      <div className="section-label mb-1.5 flex items-center gap-1.5">
        <span
          className="w-1.5 h-1.5 rounded-full shrink-0"
          style={{ backgroundColor: color }}
          aria-hidden="true"
        />
        Compound risk
      </div>
      <div className="flex items-center gap-3">
        <span
          className="text-[40px] font-semibold leading-none tracking-[-0.025em] tabular-nums"
          style={{ color }}
        >
          {compound}%
        </span>
        <span
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[13px] font-semibold leading-none"
          style={{ color, backgroundColor: tint }}
        >
          <span
            className="w-1.5 h-1.5 rounded-full shrink-0"
            style={{ backgroundColor: color }}
            aria-hidden="true"
          />
          {level}
        </span>
      </div>
      <p className="text-[13px] text-[var(--color-blue)] mt-2 tabular-nums flex items-center gap-1 font-medium">
        <IconArrowUp size={14} className="shrink-0" />
        <span>+{ptsDiff} pts when hazards combine</span>
      </p>
    </div>
  );
};
