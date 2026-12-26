import React from 'react';
import type { RiskDetail } from '../types';

interface CompareBarProps {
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

export const CompareBar: React.FC<CompareBarProps> = ({ risk }) => {
  const level = risk?.level || 'Low';
  const compound = risk ? Math.min(100, Math.round(risk.compound * 100)) : 0;
  const baseline = risk ? Math.min(100, Math.round(risk.baseline * 100)) : 0;
  const ptsDiff = Math.max(0, compound - baseline);
  const compoundColor = getSeverityColor(level);

  return (
    <div className="bg-[var(--color-surface)] rounded-[8px] px-3.5 py-3 border border-[var(--color-border)] shadow-card shrink-0">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <span className="section-label">Compound vs. baseline</span>
        <span className="font-numeric text-[11px] font-medium text-[var(--color-accent)] bg-[var(--color-accent-tint)] px-2 py-0.5 rounded-[5px] border border-[var(--color-accent-border)]">
          +{ptsDiff} pts
        </span>
      </div>

      <div className="space-y-3">
        {/* Independent averaging (Baseline) */}
        <div>
          <div className="flex justify-between items-baseline mb-1">
            <span className="text-[12px] text-[var(--color-ink-secondary)]">
              Independent averaging
            </span>
            <span className="font-numeric text-[13px] font-medium text-[var(--color-ink-secondary)]">
              {baseline}%
            </span>
          </div>
          <div className="w-full bg-[var(--color-track)] h-3 rounded-[4px] overflow-hidden">
            <div
              className="h-full rounded-[4px] transition-all duration-300 ease-out"
              style={{
                width: `${baseline}%`,
                backgroundColor: 'var(--color-ink-hint)',
              }}
            />
          </div>
        </div>

        {/* ClimaGuard compound model */}
        <div>
          <div className="flex justify-between items-baseline mb-1">
            <span className="text-[12px] font-semibold text-[var(--color-ink)]">
              ClimaGuard compound model
            </span>
            <span
              className="font-numeric text-[14px] font-medium"
              style={{ color: compoundColor }}
            >
              {compound}%
            </span>
          </div>
          <div className="w-full bg-[var(--color-track)] h-3 rounded-[4px] overflow-hidden">
            <div
              className="h-full rounded-[4px] transition-all duration-300 ease-out"
              style={{
                width: `${compound}%`,
                backgroundColor: compoundColor,
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
