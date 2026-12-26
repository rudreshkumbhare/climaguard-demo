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

const getRoadSeverityColor = (pct: number): string => {
  if (pct <= 0) return 'var(--color-ink)';
  if (pct > 15) return 'var(--color-severe)';
  if (pct > 5) return 'var(--color-high)';
  return 'var(--color-moderate)';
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

  return (
    <div className="space-y-4 shrink-0">
      {/* Plain row of four numbers with small labels, no boxes */}
      <div className="grid grid-cols-4 gap-3">
        <div>
          <div className="text-[12px] text-[var(--color-ink-secondary)] leading-snug">
            Hospitals
          </div>
          <div className="text-[18px] font-semibold tabular-nums leading-tight mt-0.5">
            <span
              style={{
                color: hospitalsIsolated > 0 ? 'var(--color-severe)' : 'var(--color-ink)',
              }}
            >
              {hospitalsIsolated}
            </span>
            <span className="text-[13px] font-normal text-[var(--color-ink-secondary)]">
              /{totalHospitals}
            </span>
          </div>
        </div>

        <div>
          <div className="text-[12px] text-[var(--color-ink-secondary)] leading-snug">
            Zones cut
          </div>
          <div className="text-[18px] font-semibold tabular-nums leading-tight mt-0.5">
            <span
              style={{
                color: zonesCutOff > 0 ? 'var(--color-severe)' : 'var(--color-ink)',
              }}
            >
              {zonesCutOff}
            </span>
            <span className="text-[13px] font-normal text-[var(--color-ink-secondary)]">
              /{totalZones}
            </span>
          </div>
        </div>

        <div>
          <div className="text-[12px] text-[var(--color-ink-secondary)] leading-snug">
            Pop. cut
          </div>
          <div
            className="text-[18px] font-semibold tabular-nums leading-tight mt-0.5 truncate"
            style={{
              color: populationIsolated > 0 ? 'var(--color-high)' : 'var(--color-ink)',
            }}
            title={populationIsolated.toLocaleString()}
          >
            {formatPopulation(populationIsolated)}
          </div>
        </div>

        <div>
          <div className="text-[12px] text-[var(--color-ink-secondary)] leading-snug whitespace-nowrap">
            Roads closed
          </div>
          <div
            className="text-[18px] font-semibold tabular-nums leading-tight mt-0.5"
            style={{ color: getRoadSeverityColor(roadsClosedPct) }}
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
