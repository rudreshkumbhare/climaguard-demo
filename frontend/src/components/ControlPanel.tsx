import React from 'react';
import type { SimulateRequest, ZoneInfo } from '../types';
import presetsData from '../data/presets.json';
import { IconCloudRain, IconSliders } from './Icons';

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

const getScenarioTone = (presetName: string) => {
  const lower = presetName.toLowerCase();
  if (lower.includes('compound')) {
    return {
      color: 'var(--color-red)',
      tint: 'var(--color-red-tint)',
    };
  }
  if (lower.includes('heavy')) {
    return {
      color: 'var(--color-orange)',
      tint: 'var(--color-orange-tint)',
    };
  }
  return {
    color: 'var(--color-green)',
    tint: 'var(--color-green-tint)',
  };
};

interface SliderRowProps {
  id: string;
  label: string;
  valueText: string;
  min: number;
  max: number;
  step: number;
  value: number;
  color: string;
  onChange: (value: number) => void;
}

const SliderRow: React.FC<SliderRowProps> = ({
  id,
  label,
  valueText,
  min,
  max,
  step,
  value,
  color,
  onChange,
}) => {
  const pct = max > min ? Math.min(100, Math.max(0, ((value - min) / (max - min)) * 100)) : 0;

  return (
    <div className="space-y-1">
      <div className="flex items-baseline justify-between gap-2">
        <label
          htmlFor={id}
          className="text-[14px] text-[var(--color-ink)] flex items-center gap-2"
        >
          <span
            className="w-2 h-2 rounded-full shrink-0"
            style={{ backgroundColor: color }}
            aria-hidden="true"
          />
          <span>{label}</span>
        </label>
        <span className="tabular-nums text-[13px] font-medium text-[var(--color-ink-secondary)]">
          {valueText}
        </span>
      </div>

      <div className="relative h-5 flex items-center">
        <div className="w-full h-1 rounded-full bg-[var(--color-track)] overflow-hidden pointer-events-none">
          <div
            className="h-full rounded-full"
            style={{ width: `${pct}%`, backgroundColor: color }}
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
    <aside className="w-[300px] min-w-[300px] max-w-[300px] h-full bg-[var(--color-surface)] border-r border-[var(--color-divider)] flex flex-col shrink-0 select-none overflow-y-auto">
      <div className="px-5 py-6 space-y-6">
        {/* Operation mode — macOS dark segmented control */}
        <div className="space-y-2">
          <div className="section-label">Operation mode</div>
          <div
            role="tablist"
            aria-label="Operation mode"
            className="grid grid-cols-2 p-0.5 bg-[var(--color-raised)] rounded-[8px]"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'authority'}
              onClick={() => onChangeMode('authority')}
              className={`min-h-[34px] px-2 text-[13px] font-medium rounded-[7px] transition-colors ${
                mode === 'authority'
                  ? 'bg-[var(--color-segment-active)] text-white'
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
              className={`min-h-[34px] px-2 text-[13px] font-medium rounded-[7px] transition-colors ${
                mode === 'citizen'
                  ? 'bg-[var(--color-segment-active)] text-white'
                  : 'text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)]'
              }`}
            >
              Citizen
            </button>
          </div>
        </div>

        {/* Citizen zone selector */}
        {mode === 'citizen' && (
          <div className="space-y-2">
            <label htmlFor="zone-select" className="section-label block">
              Citizen zone
            </label>
            <select
              id="zone-select"
              value={selectedZone}
              onChange={(e) => onChangeZone(e.target.value)}
              className="w-full min-h-[36px] bg-[var(--color-raised)] rounded-[8px] px-3 text-[14px] text-[var(--color-ink)] border border-[var(--color-divider)]"
            >
              {zones.length > 0 ? (
                zones.map((z) => (
                  <option key={z.id} value={z.id}>
                    {z.name} ({z.population.toLocaleString()})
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

        {/* Scenarios */}
        <div className="space-y-2 pt-6 border-t border-[var(--color-divider)]">
          <div className="section-label">Scenarios</div>
          <div className="space-y-1" role="radiogroup" aria-label="Scenarios">
            {Object.keys(presetsData).map((presetName) => {
              const isSelected = activePreset === presetName;
              const tone = getScenarioTone(presetName);
              return (
                <button
                  key={presetName}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => onSelectPreset(presetName)}
                  className="w-full min-h-[36px] px-2.5 py-1.5 text-[14px] rounded-[8px] text-left flex items-center gap-2.5 transition-colors hover:bg-[var(--color-raised)]"
                  style={
                    isSelected
                      ? {
                          backgroundColor: tone.tint,
                          color: tone.color,
                          fontWeight: 500,
                        }
                      : { color: 'var(--color-ink)' }
                  }
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{
                      backgroundColor: isSelected ? tone.color : 'transparent',
                      border: isSelected
                        ? 'none'
                        : '1.5px solid var(--color-ink-tertiary)',
                    }}
                    aria-hidden="true"
                  />
                  <span className="truncate">{presetName}</span>
                </button>
              );
            })}
          </div>

          {/* Use live weather */}
          <div className="pt-2 space-y-2">
            <button
              type="button"
              onClick={onFetchLiveWeather}
              disabled={liveWeatherLoading}
              className="w-full min-h-[36px] px-3 text-[13px] font-medium rounded-[8px] border border-[var(--color-divider)] text-[var(--color-accent)] hover:bg-[var(--color-raised)] transition-colors disabled:opacity-50"
            >
              {liveWeatherLoading ? 'Fetching weather...' : 'Use live weather'}
            </button>
            {weatherSource && (
              <p className="text-[12px] text-[var(--color-ink-secondary)] text-center leading-snug">
                {weatherSource === 'live'
                  ? 'Live (Open-Meteo)'
                  : 'Replaying recorded monsoon sample (45 mm/hr)'}
              </p>
            )}
          </div>
        </div>

        {/* Primary hazards (conditions — teal section icon) */}
        <div className="space-y-4 pt-6 border-t border-[var(--color-divider)]">
          <div className="section-label flex items-center gap-1.5">
            <IconCloudRain size={15} className="text-[var(--color-teal)] shrink-0" />
            <span>Primary hazards</span>
          </div>

          <SliderRow
            id="slider-rain"
            label="Rainfall"
            valueText={`${params.rain_mm_hr} mm/hr`}
            min={0}
            max={150}
            step={1}
            value={params.rain_mm_hr}
            color="var(--color-blue)"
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
            color="var(--color-teal)"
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
            color="var(--color-indigo)"
            onChange={(v) => updateField('tide_m', v)}
          />
        </div>

        {/* What-if stressors (orange sliders icon) */}
        <div className="space-y-4 pt-6 border-t border-[var(--color-divider)]">
          <div className="section-label flex items-center gap-1.5">
            <IconSliders size={15} className="text-[var(--color-orange)] shrink-0" />
            <span>What-if stressors</span>
          </div>

          <SliderRow
            id="slider-rain-inc"
            label="Rain increase"
            valueText={`+${params.rain_increase_pct}%`}
            min={0}
            max={50}
            step={1}
            value={params.rain_increase_pct}
            color="var(--color-orange)"
            onChange={(v) => updateField('rain_increase_pct', v)}
          />

          <SliderRow
            id="slider-slr"
            label="Sea level rise"
            valueText={`+${params.sea_level_rise_m.toFixed(1)} m`}
            min={0}
            max={2}
            step={0.1}
            value={params.sea_level_rise_m}
            color="var(--color-orange)"
            onChange={(v) => updateField('sea_level_rise_m', v)}
          />
        </div>
      </div>
    </aside>
  );
};
