import React from 'react';
import type { SimulateResponse } from '../types';
import {
  IconActivity,
  IconHospitalCross,
  IconMapPin,
  IconPeople,
  IconRoad,
} from './Icons';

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

const getCountTone = (value: number) => {
  if (value <= 0) {
    return {
      color: 'var(--color-ink)',
      chipBg: 'var(--color-raised)',
      chipColor: 'var(--color-ink-secondary)',
    };
  }
  if (value <= 2) {
    return {
      color: 'var(--color-orange)',
      chipBg: 'var(--color-orange-tint)',
      chipColor: 'var(--color-orange)',
    };
  }
  return {
    color: 'var(--color-red)',
    chipBg: 'var(--color-red-tint)',
    chipColor: 'var(--color-red)',
  };
};

const getPopTone = (pop: number) => {
  if (pop <= 0) {
    return {
      color: 'var(--color-ink)',
      chipBg: 'var(--color-raised)',
      chipColor: 'var(--color-ink-secondary)',
    };
  }
  if (pop < 100_000) {
    return {
      color: 'var(--color-orange)',
      chipBg: 'var(--color-orange-tint)',
      chipColor: 'var(--color-orange)',
    };
  }
  return {
    color: 'var(--color-red)',
    chipBg: 'var(--color-red-tint)',
    chipColor: 'var(--color-red)',
  };
};

const getRoadTone = (pct: number) => {
  if (pct <= 0) {
    return {
      color: 'var(--color-ink)',
      chipBg: 'var(--color-raised)',
      chipColor: 'var(--color-ink-secondary)',
    };
  }
  if (pct <= 10) {
    return {
      color: 'var(--color-orange)',
      chipBg: 'var(--color-orange-tint)',
      chipColor: 'var(--color-orange)',
    };
  }
  return {
    color: 'var(--color-red)',
    chipBg: 'var(--color-red-tint)',
    chipColor: 'var(--color-red)',
  };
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

  const hospTone = getCountTone(hospitalsIsolated);
  const zoneTone = getCountTone(zonesCutOff);
  const popTone = getPopTone(populationIsolated);
  const roadTone = getRoadTone(roadsClosedPct);

  return (
    <div className="space-y-3 shrink-0">
      {/* Section title with red icon */}
      <div className="section-label flex items-center gap-1.5">
        <IconActivity size={14} className="text-[var(--color-red)] shrink-0" />
        <span>Impact</span>
      </div>

      {/* Plain row of metrics with small round tinted icon chips */}
      <div className="grid grid-cols-4 gap-2.5">
        <div>
          <div className="flex items-center gap-1.5 mb-1">
            <span
              className="w-6 h-6 rounded-full flex items-center justify-center shrink-0"
              style={{ backgroundColor: hospTone.chipBg, color: hospTone.chipColor }}
            >
              <IconHospitalCross size={12} />
            </span>
            <span className="text-[12px] text-[var(--color-ink-secondary)] leading-none truncate">
              Hospitals
            </span>
          </div>
          <div className="text-[17px] font-semibold tabular-nums leading-tight">
            <span style={{ color: hospTone.color }}>{hospitalsIsolated}</span>{' '}
            <span className="text-[12px] font-normal text-[var(--color-ink-secondary)]">
              of {totalHospitals}
            </span>
          </div>
        </div>

        <div>
          <div className="flex items-center gap-1.5 mb-1">
            <span
              className="w-6 h-6 rounded-full flex items-center justify-center shrink-0"
              style={{ backgroundColor: zoneTone.chipBg, color: zoneTone.chipColor }}
            >
              <IconMapPin size={12} />
            </span>
            <span className="text-[12px] text-[var(--color-ink-secondary)] leading-none truncate">
              Zones
            </span>
          </div>
          <div className="text-[17px] font-semibold tabular-nums leading-tight">
            <span style={{ color: zoneTone.color }}>{zonesCutOff}</span>{' '}
            <span className="text-[12px] font-normal text-[var(--color-ink-secondary)]">
              of {totalZones}
            </span>
          </div>
        </div>

        <div>
          <div className="flex items-center gap-1.5 mb-1">
            <span
              className="w-6 h-6 rounded-full flex items-center justify-center shrink-0"
              style={{ backgroundColor: popTone.chipBg, color: popTone.chipColor }}
            >
              <IconPeople size={12} />
            </span>
            <span className="text-[12px] text-[var(--color-ink-secondary)] leading-none truncate">
              People
            </span>
          </div>
          <div
            className="text-[17px] font-semibold tabular-nums leading-tight truncate"
            style={{ color: popTone.color }}
            title={populationIsolated.toLocaleString()}
          >
            {formatPopulation(populationIsolated)}
          </div>
        </div>

        <div>
          <div className="flex items-center gap-1.5 mb-1">
            <span
              className="w-6 h-6 rounded-full flex items-center justify-center shrink-0"
              style={{ backgroundColor: roadTone.chipBg, color: roadTone.chipColor }}
            >
              <IconRoad size={12} />
            </span>
            <span className="text-[12px] text-[var(--color-ink-secondary)] leading-none truncate">
              Roads
            </span>
          </div>
          <div
            className="text-[17px] font-semibold tabular-nums leading-tight"
            style={{ color: roadTone.color }}
          >
            {roadsClosedPct.toFixed(1)}%
          </div>
        </div>
      </div>

      {/* Subtle metadata line */}
      <div className="flex items-center justify-between text-[12px] text-[var(--color-ink-secondary)] tabular-nums pt-0.5">
        <span>Avg reroute +{avgExtraKm.toFixed(1)} km</span>
        <span>Compute {computeMs.toFixed(0)} ms</span>
      </div>
    </div>
  );
};
