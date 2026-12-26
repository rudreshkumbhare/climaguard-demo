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
    <div className="bg-[var(--color-surface)] rounded-[8px] p-2.5 border border-[var(--color-border)] shadow-card shrink-0 space-y-2">
      {/* Single row of 4 metric tiles */}
      <div className="grid grid-cols-4 gap-1.5">
        {/* 1. Hospitals isolated */}
        <div className="bg-[var(--color-bg)] px-2 py-2 rounded-[6px] border border-[var(--color-border)]">
          <div className="text-[9.5px] font-medium text-[var(--color-ink-secondary)] uppercase tracking-[0.03em] whitespace-nowrap">
            Hospitals
          </div>
          <div className="font-numeric text-[17px] font-medium leading-tight mt-1">
            <span
              style={{
                color: hospitalsIsolated > 0 ? 'var(--color-severe)' : 'var(--color-ink)',
              }}
            >
              {hospitalsIsolated}
            </span>
            <span className="text-[11px] text-[var(--color-ink-hint)]">
              /{totalHospitals}
            </span>
          </div>
        </div>

        {/* 2. Zones cut off */}
        <div className="bg-[var(--color-bg)] px-2 py-2 rounded-[6px] border border-[var(--color-border)]">
          <div className="text-[9.5px] font-medium text-[var(--color-ink-secondary)] uppercase tracking-[0.03em] whitespace-nowrap">
            Zones cut
          </div>
          <div className="font-numeric text-[17px] font-medium leading-tight mt-1">
            <span
              style={{
                color: zonesCutOff > 0 ? 'var(--color-severe)' : 'var(--color-ink)',
              }}
            >
              {zonesCutOff}
            </span>
            <span className="text-[11px] text-[var(--color-ink-hint)]">
              /{totalZones}
            </span>
          </div>
        </div>

        {/* 3. Population cut */}
        <div className="bg-[var(--color-bg)] px-2 py-2 rounded-[6px] border border-[var(--color-border)]">
          <div className="text-[9.5px] font-medium text-[var(--color-ink-secondary)] uppercase tracking-[0.03em] whitespace-nowrap">
            Pop. cut
          </div>
          <div
            className="font-numeric text-[16px] font-medium leading-tight mt-1 truncate"
            style={{
              color: populationIsolated > 0 ? 'var(--color-high)' : 'var(--color-ink)',
            }}
            title={populationIsolated.toLocaleString()}
          >
            {formatPopulation(populationIsolated)}
          </div>
        </div>

        {/* 4. Roads closed % */}
        <div className="bg-[var(--color-bg)] px-2 py-2 rounded-[6px] border border-[var(--color-border)]">
          <div className="text-[9.5px] font-medium text-[var(--color-ink-secondary)] uppercase tracking-[0.03em] whitespace-nowrap">
            Roads closed
          </div>
          <div
            className="font-numeric text-[16px] font-medium leading-tight mt-1"
            style={{ color: getRoadSeverityColor(roadsClosedPct) }}
          >
            {roadsClosedPct.toFixed(1)}%
          </div>
        </div>
      </div>

      {/* Footer line: avg reroute and compute time */}
      <div className="flex items-center justify-between text-[11px] text-[var(--color-ink-secondary)] px-1 pt-0.5 border-t border-[var(--color-border)]">
        <span>
          Avg reroute{' '}
          <span className="font-numeric text-[var(--color-ink)]">
            +{avgExtraKm.toFixed(1)} km
          </span>
        </span>
        <span>
          Compute{' '}
          <span className="font-numeric text-[var(--color-ink)]">
            {computeMs.toFixed(0)} ms
          </span>
        </span>
      </div>
    </div>
  );
};
