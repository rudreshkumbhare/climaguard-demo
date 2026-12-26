import React from 'react';
import type { RiskDetail } from '../types';

interface ThreatGaugeProps {
  risk?: RiskDetail;
}

const getSeverityPalette = (lvl: string) => {
  switch (lvl.toLowerCase()) {
    case 'severe':
      return {
        color: 'var(--color-severe)',
        bg: 'var(--color-severe-tint)',
        border: 'var(--color-severe-border)',
      };
    case 'high':
      return {
        color: 'var(--color-high)',
        bg: 'var(--color-high-tint)',
        border: 'var(--color-high-border)',
      };
    case 'moderate':
      return {
        color: 'var(--color-moderate)',
        bg: 'var(--color-moderate-tint)',
        border: 'var(--color-moderate-border)',
      };
    default:
      return {
        color: 'var(--color-low)',
        bg: 'var(--color-low-tint)',
        border: 'var(--color-low-border)',
      };
  }
};

export const ThreatGauge: React.FC<ThreatGaugeProps> = ({ risk }) => {
  const level = risk?.level || 'Low';
  const compound = risk ? Math.min(100, Math.max(0, Math.round(risk.compound * 100))) : 0;
  const baseline = risk ? Math.min(100, Math.max(0, Math.round(risk.baseline * 100))) : 0;
  const ptsDiff = Math.max(0, compound - baseline);

  const severity = getSeverityPalette(level);
  const strokeWidth = 5;
  const radius = 19;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - compound / 100);

  return (
    <div className="bg-[var(--color-surface)] rounded-[8px] px-3.5 py-2.5 border border-[var(--color-border)] shadow-card flex items-center justify-between gap-3 shrink-0">
      {/* Compact Ring Gauge & Summary */}
      <div className="flex items-center gap-3 min-w-0">
        <div className="relative w-12 h-12 flex items-center justify-center shrink-0">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 48 48" aria-hidden="true">
            <circle
              cx="24"
              cy="24"
              r={radius}
              fill="none"
              stroke="var(--color-track)"
              strokeWidth={strokeWidth}
            />
            <circle
              cx="24"
              cy="24"
              r={radius}
              fill="none"
              stroke={severity.color}
              strokeWidth={strokeWidth}
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="butt"
              className="transition-all duration-300 ease-out"
            />
          </svg>
          <span className="absolute font-numeric text-[12px] font-medium text-[var(--color-ink)]">
            {compound}%
          </span>
        </div>

        <div className="min-w-0">
          <div className="section-label">Compound threat</div>
          <div className="text-[12px] text-[var(--color-ink-secondary)] mt-0.5 flex flex-wrap items-center gap-x-2.5">
            <span>
              Baseline{' '}
              <span className="font-numeric text-[var(--color-ink)]">{baseline}%</span>
            </span>
            <span className="font-numeric text-[var(--color-ink-secondary)]">
              +{ptsDiff} pts synergy
            </span>
          </div>
        </div>
      </div>

      {/* Flat Tinted Severity Badge */}
      <span
        className="px-2.5 py-1 rounded-[6px] text-[11px] font-semibold border tracking-[0.06em] uppercase shrink-0"
        style={{
          color: severity.color,
          backgroundColor: severity.bg,
          borderColor: severity.border,
        }}
      >
        {level}
      </span>
    </div>
  );
};
