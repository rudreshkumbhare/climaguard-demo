import React from 'react';
import type { SimulateRequest, ZoneInfo } from '../types';
import presetsData from '../data/presets.json';

interface ControlPanelProps {
  params: SimulateRequest;
  onChangeParams: (params: SimulateRequest) => void;
  mode: 'authority' | 'citizen';
  onChangeMode: (mode: 'authority' | 'citizen') => void;
  selectedZone: string;
  onChangeZone: (zoneId: string) => void;
  zones: ZoneInfo[];
  onFetchLiveWeather: () => void;
  liveWeatherLoading: boolean;
  activePreset: string | null;
  onSelectPreset: (name: string) => void;
  weatherSource?: 'live' | 'cache' | null;
}

interface SliderRowProps {
  id: string;
  label: string;
  valueText: string;
  min: number;
  max: number;
  step: number;
  value: number;
  minLabel: string;
  midLabel: string;
  maxLabel: string;
  onChange: (value: number) => void;
  highlightValue?: boolean;
}

const SliderRow: React.FC<SliderRowProps> = ({
  id,
  label,
  valueText,
  min,
  max,
  step,
  value,
  minLabel,
  midLabel,
  maxLabel,
  onChange,
  highlightValue = false,
}) => {
  const pct = max > min ? Math.min(100, Math.max(0, ((value - min) / (max - min)) * 100)) : 0;

  return (
    <div className="space-y-0.5">
      <div className="flex items-baseline justify-between gap-2">
        <label
          htmlFor={id}
          className="text-[12px] font-medium text-[var(--color-ink)]"
        >
          {label}
        </label>
        <span
          className={`font-numeric text-[12px] font-medium ${
            highlightValue ? 'text-[var(--color-moderate)]' : 'text-[var(--color-ink)]'
          }`}
        >
          {valueText}
        </span>
      </div>

      {/* Thin 4px track #DDE1E5 with solid filled teal part behind transparent range input */}
      <div className="relative h-4 flex items-center">
        <div className="w-full h-1 rounded-full bg-[var(--color-border)] overflow-hidden pointer-events-none">
          <div
            className="h-full bg-[var(--color-accent)] rounded-full"
            style={{ width: `${pct}%` }}
          />
        </div>
        <input
          id={id}
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(parseFloat(e.target.value))}
          className="cg-slider"
        />
      </div>

      <div className="flex justify-between font-numeric text-[10px] text-[var(--color-ink-hint)] leading-none">
        <span>{minLabel}</span>
        <span>{midLabel}</span>
        <span>{maxLabel}</span>
      </div>
    </div>
  );
};

export const ControlPanel: React.FC<ControlPanelProps> = ({
  params,
  onChangeParams,
  mode,
  onChangeMode,
  selectedZone,
  onChangeZone,
  zones,
  onFetchLiveWeather,
  liveWeatherLoading,
  activePreset,
  onSelectPreset,
  weatherSource,
}) => {
  const updateField = (field: keyof SimulateRequest, value: number) => {
    onChangeParams({
      ...params,
      [field]: value,
    });
  };

  return (
    <aside className="w-[300px] min-w-[300px] max-w-[300px] h-full bg-[var(--color-surface)] border-r border-[var(--color-border)] flex flex-col shrink-0 select-none overflow-y-auto">
      <div className="px-4 py-3.5 space-y-4">
        {/* Operation mode segmented control */}
        <div>
          <div className="section-label mb-2">Operation mode</div>
          <div
            role="tablist"
            aria-label="Operation mode"
            className="grid grid-cols-2 p-1 bg-[var(--color-surface-muted)] rounded-[8px] border border-[var(--color-border)] gap-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'authority'}
              onClick={() => onChangeMode('authority')}
              className={`min-h-[36px] px-2 text-[12px] font-medium rounded-[6px] transition-colors ${
                mode === 'authority'
                  ? 'bg-[var(--color-surface)] text-[var(--color-accent)] font-semibold shadow-card'
                  : 'text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)]'
              }`}
            >
              Authority
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'citizen'}
              onClick={() => onChangeMode('citizen')}
              className={`min-h-[36px] px-2 text-[12px] font-medium rounded-[6px] transition-colors ${
                mode === 'citizen'
                  ? 'bg-[var(--color-surface)] text-[var(--color-accent)] font-semibold shadow-card'
                  : 'text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)]'
              }`}
            >
              Citizen
            </button>
          </div>
        </div>

        {/* Zone Selector (Citizen Mode only) */}
        {mode === 'citizen' && (
          <div className="space-y-1.5">
            <label htmlFor="zone-select" className="section-label block">
              Citizen zone
            </label>
            <select
              id="zone-select"
              value={selectedZone}
              onChange={(e) => onChangeZone(e.target.value)}
              className="w-full min-h-[36px] bg-[var(--color-surface)] border border-[var(--color-border-strong)] rounded-[8px] px-2.5 text-[12px] font-medium text-[var(--color-ink)]"
            >
              {zones.length > 0 ? (
                zones.map((z) => (
                  <option key={z.id} value={z.id}>
                    {z.name} (Pop. {z.population.toLocaleString()})
                  </option>
                ))
              ) : (
                <>
                  <option value="z1">Dharavi</option>
                  <option value="z2">Sion</option>
                  <option value="z3">Kurla West</option>
                </>
              )}
            </select>
          </div>
        )}

        {/* Scenarios as three selectable radio rows */}
        <div>
          <div className="section-label mb-2">Scenarios</div>
          <div className="space-y-1.5" role="radiogroup" aria-label="Scenarios">
            {Object.keys(presetsData).map((presetName) => {
              const isSelected = activePreset === presetName;
              return (
                <button
                  key={presetName}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => onSelectPreset(presetName)}
                  className={`w-full min-h-[36px] px-3 py-1.5 text-[12px] rounded-[8px] text-left border flex items-center gap-2.5 transition-colors ${
                    isSelected
                      ? 'bg-[var(--color-accent-tint)] border-[var(--color-accent)] text-[var(--color-ink)] font-semibold'
                      : 'bg-[var(--color-surface)] border-[var(--color-border)] text-[var(--color-ink)] font-medium hover:bg-[var(--color-bg)]'
                  }`}
                >
                  <span
                    className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center shrink-0 ${
                      isSelected
                        ? 'border-[var(--color-accent)] bg-[var(--color-surface)]'
                        : 'border-[var(--color-border-strong)] bg-[var(--color-surface)]'
                    }`}
                    aria-hidden="true"
                  >
                    {isSelected && (
                      <span className="w-2 h-2 rounded-full bg-[var(--color-accent)]" />
                    )}
                  </span>
                  <span className="truncate">{presetName}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Use live weather secondary outline button */}
        <div className="space-y-1.5">
          <button
            type="button"
            onClick={onFetchLiveWeather}
            disabled={liveWeatherLoading}
            className="w-full min-h-[36px] px-3 text-[12px] font-medium rounded-[8px] bg-[var(--color-surface)] hover:bg-[var(--color-bg)] border border-[var(--color-border-strong)] text-[var(--color-accent)] flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z" />
            </svg>
            {liveWeatherLoading ? 'Fetching weather...' : 'Use live weather'}
          </button>
          {weatherSource && (
            <div className="flex justify-center">
              <span
                className={`text-[11px] font-medium px-2.5 py-0.5 rounded-[6px] border text-center leading-tight ${
                  weatherSource === 'live'
                    ? 'bg-[var(--color-low-tint)] text-[var(--color-low)] border-[var(--color-low-border)]'
                    : 'bg-[var(--color-moderate-tint)] text-[var(--color-moderate)] border-[var(--color-moderate-border)]'
                }`}
              >
                {weatherSource === 'live'
                  ? 'Live (Open-Meteo)'
                  : 'Replaying recorded monsoon sample (45 mm/hr)'}
              </span>
            </div>
          )}
        </div>

        {/* Primary Hazards */}
        <div className="space-y-3 pt-3 border-t border-[var(--color-border)]">
          <div className="section-label">Primary hazards</div>

          <SliderRow
            id="slider-rain"
            label="Rainfall"
            valueText={`${params.rain_mm_hr} mm/hr`}
            min={0}
            max={150}
            step={1}
            value={params.rain_mm_hr}
            minLabel="0"
            midLabel="75"
            maxLabel="150"
            onChange={(v) => updateField('rain_mm_hr', v)}
          />

          <SliderRow
            id="slider-surge"
            label="Storm surge"
            valueText={`${params.surge_m.toFixed(1)} m`}
            min={0}
            max={3}
            step={0.1}
            value={params.surge_m}
            minLabel="0.0 m"
            midLabel="1.5 m"
            maxLabel="3.0 m"
            onChange={(v) => updateField('surge_m', v)}
          />

          <SliderRow
            id="slider-tide"
            label="Astronomical tide"
            valueText={`${params.tide_m.toFixed(1)} m`}
            min={0}
            max={3}
            step={0.1}
            value={params.tide_m}
            minLabel="0.0 m"
            midLabel="1.5 m"
            maxLabel="3.0 m"
            onChange={(v) => updateField('tide_m', v)}
          />
        </div>

        {/* What-If Stressors */}
        <div className="space-y-3 pt-3 border-t border-[var(--color-border)]">
          <div
            className="section-label"
            style={{ color: 'var(--color-moderate)' }}
          >
            What-if stressors
          </div>

          <SliderRow
            id="slider-rain-inc"
            label="Rain increase"
            valueText={`+${params.rain_increase_pct}%`}
            min={0}
            max={50}
            step={1}
            value={params.rain_increase_pct}
            minLabel="+0%"
            midLabel="+25%"
            maxLabel="+50%"
            onChange={(v) => updateField('rain_increase_pct', v)}
            highlightValue={params.rain_increase_pct > 0}
          />

          <SliderRow
            id="slider-slr"
            label="Sea level rise"
            valueText={`+${params.sea_level_rise_m.toFixed(1)} m`}
            min={0}
            max={2}
            step={0.1}
            value={params.sea_level_rise_m}
            minLabel="+0.0 m"
            midLabel="+1.0 m"
            maxLabel="+2.0 m"
            onChange={(v) => updateField('sea_level_rise_m', v)}
            highlightValue={params.sea_level_rise_m > 0}
          />
        </div>
      </div>
    </aside>
  );
};
