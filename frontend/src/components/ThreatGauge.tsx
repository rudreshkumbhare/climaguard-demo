import React from 'react';
import type { RiskDetail } from '../types';

interface ThreatGaugeProps {
  risk?: RiskDetail;
}

const getSeverityColor = (lvl: string) => {
  switch (lvl.toLowerCase()) {
    case 'severe':
      return 'var(--color-severe)';
    case 'high':
      return 'var(--color-high)';
    case 'moderate':
      return 'var(--color-moderate)';
    default:
      return 'var(--color-low)';
  }
};

export const ThreatGauge: React.FC<ThreatGaugeProps> = ({ risk }) => {
  const level = risk?.level || 'Low';
  const compound = risk ? Math.min(100, Math.max(0, Math.round(risk.compound * 100))) : 0;
  const baseline = risk ? Math.min(100, Math.max(0, Math.round(risk.baseline * 100))) : 0;
  const ptsDiff = Math.max(0, compound - baseline);
  const color = getSeverityColor(level);

  return (
    <div className="shrink-0">
      <div className="section-label mb-1">Compound risk</div>
      <div className="flex items-baseline gap-3">
        <span
          className="text-[40px] font-semibold leading-none tracking-[-0.025em] tabular-nums"
          style={{ color }}
        >
          {compound}%
        </span>
        <span
          className="text-[17px] font-semibold leading-none"
          style={{ color }}
        >
          {level}
        </span>
      </div>
      <p className="text-[13px] text-[var(--color-ink-secondary)] mt-1.5 tabular-nums">
        +{ptsDiff} pts when hazards combine
      </p>
    </div>
  );
};
