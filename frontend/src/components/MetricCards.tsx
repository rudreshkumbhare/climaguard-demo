import React from 'react';
import type { SimulateResponse } from '../types';

interface MetricCardsProps {
  simulation?: SimulateResponse;
}

const formatPopulation = (pop: number): string => {
  if (pop < 1_000_000) {
    return pop.toLocaleString();
  }
  const millions = pop / 1_000_000;
  const formatted =
    millions % 1 === 0
      ? millions.toFixed(0)
      : parseFloat(millions.toFixed(2)).toString();
  return `${formatted}M`;
};

const iconProps = {
  width: 14,
  height: 14,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.75,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true as const,
  className: 'shrink-0',
};

export const MetricCards: React.FC<MetricCardsProps> = ({ simulation }) => {
  const cascade = simulation?.cascade;
  const flood = simulation?.flood;

  const hospitalsIsolated = cascade?.metrics.hospitals_isolated ?? 0;
  const totalHospitals = cascade?.hospitals.length ?? 8;
  const zonesCutOff = cascade?.metrics.zones_cut_off ?? 0;
  const totalZones = cascade?.zones.length ?? 10;
  const populationIsolated = cascade?.metrics.population_isolated ?? 0;
  const roadsClosedPct = flood?.roads_closed_pct ?? 0;
  const avgExtraKm = cascade?.metrics.avg_extra_km ?? 0;
  const computeMs = simulation?.compute_ms ?? 0;

  const hospColor = hospitalsIsolated > 0 ? 'var(--color-red)' : 'var(--color-ink)';
  const zoneColor = zonesCutOff > 0 ? 'var(--color-orange)' : 'var(--color-ink)';
  const popColor = populationIsolated > 0 ? 'var(--color-red)' : 'var(--color-ink)';
  const roadColor = roadsClosedPct > 0 ? 'var(--color-orange)' : 'var(--color-ink)';

  return (
    <div className="space-y-4 shrink-0">
      <h2 className="text-[17px] font-semibold text-[var(--color-ink)] leading-tight">
        Impact
      </h2>

      {/* Plain numbers with inline 14px stroke icons (no chip background) */}
      <div className="grid grid-cols-4 gap-2.5">
        <div className="min-w-0">
          <div className="flex items-center gap-1 text-[12px] text-[var(--color-ink-secondary)] leading-snug">
            <span style={{ color: hospitalsIsolated > 0 ? 'var(--color-red)' : 'var(--color-ink-secondary)' }} className="flex items-center">
              <svg {...iconProps}>
                <path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6V3z" />
              </svg>
            </span>
            <span className="truncate">Hospitals</span>
          </div>
          <div className="text-[17px] font-semibold tabular-nums leading-tight mt-1">
            <span style={{ color: hospColor }}>{hospitalsIsolated}</span>{' '}
            <span className="text-[12px] font-normal text-[var(--color-ink-secondary)]">
              of {totalHospitals}
            </span>
          </div>
        </div>

        <div className="min-w-0">
          <div className="flex items-center gap-1 text-[12px] text-[var(--color-ink-secondary)] leading-snug">
            <span style={{ color: zonesCutOff > 0 ? 'var(--color-orange)' : 'var(--color-ink-secondary)' }} className="flex items-center">
              <svg {...iconProps}>
                <path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" />
                <circle cx="12" cy="9.5" r="2.5" />
              </svg>
            </span>
            <span className="truncate">Zones cut</span>
          </div>
          <div className="text-[17px] font-semibold tabular-nums leading-tight mt-1">
            <span style={{ color: zoneColor }}>{zonesCutOff}</span>{' '}
            <span className="text-[12px] font-normal text-[var(--color-ink-secondary)]">
              of {totalZones}
            </span>
          </div>
        </div>

        <div className="min-w-0">
          <div className="flex items-center gap-1 text-[12px] text-[var(--color-ink-secondary)] leading-snug">
            <span style={{ color: populationIsolated > 0 ? 'var(--color-red)' : 'var(--color-ink-secondary)' }} className="flex items-center">
              <svg {...iconProps}>
                <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="3.5" />
                <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                <path d="M16.5 3.63a3.5 3.5 0 0 1 0 6.74" />
              </svg>
            </span>
            <span className="truncate">People</span>
          </div>
          <div
            className="text-[17px] font-semibold tabular-nums leading-tight mt-1"
            style={{ color: popColor }}
            title={populationIsolated.toLocaleString()}
          >
            {formatPopulation(populationIsolated)}
          </div>
        </div>

        <div className="min-w-0">
          <div className="flex items-center gap-1 text-[12px] text-[var(--color-ink-secondary)] leading-snug">
            <span style={{ color: roadsClosedPct > 0 ? 'var(--color-orange)' : 'var(--color-ink-secondary)' }} className="flex items-center">
              <svg {...iconProps}>
                <path d="M5 21L9 3" />
                <path d="M19 21L15 3" />
                <line x1="12" y1="6" x2="12" y2="8" />
                <line x1="12" y1="12" x2="12" y2="14" />
                <line x1="12" y1="17" x2="12" y2="19" />
              </svg>
            </span>
            <span className="truncate">Roads</span>
          </div>
          <div
            className="text-[17px] font-semibold tabular-nums leading-tight mt-1"
            style={{ color: roadColor }}
          >
            {roadsClosedPct.toFixed(1)}%
          </div>
        </div>
      </div>

      {/* Subtle metadata line */}
      <div className="flex items-center justify-between text-[12px] text-[var(--color-ink-secondary)] tabular-nums">
        <span>Avg reroute +{avgExtraKm.toFixed(1)} km</span>
        <span>Compute {computeMs.toFixed(0)} ms</span>
      </div>
    </div>
  );
};
