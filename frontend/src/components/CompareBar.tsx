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
  const compound = risk ? Math.min(100, Math.max(0, Math.round(risk.compound * 100))) : 0;
  const baseline = risk ? Math.min(100, Math.max(0, Math.round(risk.baseline * 100))) : 0;
  const compoundColor = getSeverityColor(level);

  // Align tick label so it never clips off the left or right edge
  const labelStyle: React.CSSProperties =
    baseline <= 16
      ? { left: `${baseline}%`, transform: 'translateX(0%)' }
      : baseline >= 84
      ? { left: `${baseline}%`, transform: 'translateX(-100%)' }
      : { left: `${baseline}%`, transform: 'translateX(-50%)' };

  return (
    <div className="shrink-0 pt-1">
      <div className="relative h-2 w-full bg-[var(--color-track)] rounded-full">
        {/* Compound fill */}
        <div
          className="h-full rounded-full transition-all duration-300 ease-out"
          style={{
            width: `${compound}%`,
            backgroundColor: compoundColor,
          }}
        />
        {/* Vertical tick at independent-averaging value */}
        <span
          className="absolute -top-1 -bottom-1 w-[2px] bg-[var(--color-ink)] rounded-full"
          style={{ left: `calc(${baseline}% - 1px)` }}
          aria-hidden="true"
        />
      </div>

      <div className="relative h-5 mt-1.5">
        <span
          className="absolute top-0 text-[12px] text-[var(--color-ink-secondary)] tabular-nums whitespace-nowrap"
          style={labelStyle}
        >
          Averaging {baseline}%
        </span>
      </div>
    </div>
  );
};
