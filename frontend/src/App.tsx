import React, { useState, useEffect, useRef } from 'react';
import { ControlPanel } from './components/ControlPanel';
import { MapView } from './components/MapView';
import { ThreatGauge } from './components/ThreatGauge';
import { CompareBar } from './components/CompareBar';
import { MetricCards } from './components/MetricCards';
import { PlanPanel } from './components/PlanPanel';
import {
  getRegion,
  simulate,
  getPlan,
  getWeatherLive,
  getBackendStatus,
  subscribeBackendStatus,
  type BackendStatus,
} from './api';
import type {
  RegionResponse,
  SimulateRequest,
  SimulateResponse,
  PlanResponse,
  PresetsMap,
  WeatherResponse,
} from './types';
import presetsDataRaw from './data/presets.json';

const presetsData = presetsDataRaw as PresetsMap;

export const App: React.FC = () => {
  // Region & initial setup
  const [region, setRegion] = useState<RegionResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Simulation parameters (defaults to Normal preset)
  const initialPreset = 'Normal';
  const [activePreset, setActivePreset] = useState<string | null>(initialPreset);
  const [params, setParams] = useState<SimulateRequest>({
    rain_mm_hr: presetsData[initialPreset]?.rain_mm_hr ?? 10,
    surge_m: presetsData[initialPreset]?.surge_m ?? 0.0,
    tide_m: presetsData[initialPreset]?.tide_m ?? 0.5,
    rain_increase_pct: 0,
    sea_level_rise_m: 0,
  });

  // Mode and Zone state
  const [mode, setMode] = useState<'authority' | 'citizen'>('authority');
  const [selectedZone, setSelectedZone] = useState<string>('z1');

  // Simulation & Plan responses
  const [simulation, setSimulation] = useState<SimulateResponse | null>(null);
  const [plan, setPlan] = useState<PlanResponse | null>(null);

  // Loading states
  const [simLoading, setSimLoading] = useState<boolean>(false);
  const [planLoading, setPlanLoading] = useState<boolean>(false);
  const [liveWeatherLoading, setLiveWeatherLoading] = useState<boolean>(false);
  const [planError, setPlanError] = useState<string | null>(null);
  const [weatherInfo, setWeatherInfo] = useState<WeatherResponse | null>(null);

  // Ref to hold previous simulation response while recomputing
  const previousSimulation = useRef<SimulateResponse | null>(null);
  const previousPlan = useRef<PlanResponse | null>(null);

  // Refs for tracking in-flight simulation request and cancellation
  const simulateAbortControllerRef = useRef<AbortController | null>(null);
  const latestSimRequestIdRef = useRef<number>(0);

  // Backend connection status: 'connecting' | 'live' | 'mock'
  const [backendStatus, setBackendStatus] = useState<BackendStatus>(getBackendStatus());

  useEffect(() => {
    const unsubscribe = subscribeBackendStatus(setBackendStatus);
    return unsubscribe;
  }, []);

  // Cleanup in-flight simulation request on unmount
  useEffect(() => {
    return () => {
      if (simulateAbortControllerRef.current) {
        simulateAbortControllerRef.current.abort();
      }
    };
  }, []);

  // 1. Fetch static region data once on mount
  useEffect(() => {
    let mounted = true;

    getRegion()
      .then((data) => {
        if (mounted) {
          setRegion(data);
          if (data.zones && data.zones.length > 0) {
            setSelectedZone(data.zones[0].id);
          }
        }
      })
      .catch((err) => {
        if (mounted) {
          setError(`Region load failed: ${err.message || String(err)}`);
        }
      });
    return () => {
      mounted = false;
    };
  }, []);

  // 2. Debounced simulation trigger (500 ms debounce after last change)
  useEffect(() => {
    setSimLoading(true);

    const timer = setTimeout(() => {
      // Cancel previous in-flight request when a new one starts
      if (simulateAbortControllerRef.current) {
        simulateAbortControllerRef.current.abort();
      }
      const controller = new AbortController();
      simulateAbortControllerRef.current = controller;

      const requestId = ++latestSimRequestIdRef.current;
      setError(null);

      simulate(params, controller.signal)
        .then((simResult) => {
          // Ignore any response that is not for the latest request
          if (requestId !== latestSimRequestIdRef.current || controller.signal.aborted) {
            return;
          }
          setSimulation(simResult);
          previousSimulation.current = simResult;
        })
        .catch((err: any) => {
          // Ignore aborted requests
          if (err.name === 'AbortError' || controller.signal.aborted) {
            return;
          }
          if (requestId !== latestSimRequestIdRef.current) {
            return;
          }
          setError(`Simulation error: ${err.message || String(err)}`);
        })
        .finally(() => {
          if (requestId === latestSimRequestIdRef.current) {
            setSimLoading(false);
          }
        });
    }, 500);

    return () => {
      clearTimeout(timer);
    };
  }, [params]);

  // 3. Whenever simulation or mode or selectedZone changes, update the plan (debounced)
  useEffect(() => {
    if (!simulation) return;

    setPlanLoading(true);
    setPlanError(null);
    const timer = setTimeout(() => {
      getPlan({
        simulation,
        mode,
        zone_id: mode === 'citizen' ? selectedZone : undefined,
      })
        .then((planResult) => {
          setPlan(planResult);
          previousPlan.current = planResult;
          setPlanError(null);
        })
        .catch((err) => {
          const msg = err.message || String(err);
          setPlanError(msg);
          setError(`Plan error: ${msg}`);
        })
        .finally(() => {
          setPlanLoading(false);
        });
    }, 250);

    return () => clearTimeout(timer);
  }, [simulation, mode, selectedZone]);

  // Preset selection handler
  const handleSelectPreset = (presetName: string) => {
    const p = presetsData[presetName];
    if (p) {
      setActivePreset(presetName);
      setParams({
        rain_mm_hr: p.rain_mm_hr,
        surge_m: p.surge_m,
        tide_m: p.tide_m,
        rain_increase_pct: 0,
        sea_level_rise_m: 0,
      });
    }
  };

  // Params change from sliders handler
  const handleParamsChange = (newParams: SimulateRequest) => {
    setActivePreset(null);
    setParams(newParams);
  };

  // Fetch live weather
  const handleFetchLiveWeather = async () => {
    setLiveWeatherLoading(true);
    setError(null);
    try {
      const weather = await getWeatherLive();
      setWeatherInfo(weather);
      setActivePreset(null);
      setParams((prev) => ({
        ...prev,
        rain_mm_hr: Math.round(weather.rain_mm_hr * 10) / 10,
      }));
    } catch (err: any) {
      setError(`Weather fetch failed: ${err.message || String(err)}`);
    } finally {
      setLiveWeatherLoading(false);
    }
  };

  // Keep previous simulation visible while recomputing
  const currentSim = simulation || previousSimulation.current;

  // Derive selected zone status for citizen advisory highlight (read-only)
  const selectedZoneStatus =
    currentSim?.cascade.zones.find((z) => z.id === selectedZone)?.status ?? 'OK';

  // Faint severity tint + 3px left bar for hero block
  const riskLevelLower = (currentSim?.risk?.level || 'Low').toLowerCase();
  const heroColor =
    riskLevelLower === 'severe'
      ? 'var(--color-severe)'
      : riskLevelLower === 'high'
      ? 'var(--color-high)'
      : riskLevelLower === 'moderate'
      ? 'var(--color-moderate)'
      : 'var(--color-low)';
  const heroBg =
    riskLevelLower === 'severe'
      ? 'var(--color-severe-soft)'
      : riskLevelLower === 'high'
      ? 'var(--color-high-soft)'
      : riskLevelLower === 'moderate'
      ? 'var(--color-moderate-soft)'
      : 'var(--color-low-soft)';

  return (
    <div className="fixed inset-0 h-full w-full flex flex-col bg-[var(--color-bg)] text-[var(--color-ink)] overflow-hidden font-sans">
      {/* ── Header (52px, neutral dark bar with hairline divider) ───────── */}
      <header className="h-[52px] bg-[var(--color-surface)] border-b border-[var(--color-divider)] px-5 flex items-center justify-between shrink-0 z-20">
        <div className="flex items-center gap-3 min-w-0">
          <span
            className="w-5 h-5 rounded-[5px] bg-[var(--color-accent)] flex items-center justify-center shrink-0"
            aria-hidden="true"
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 16 16"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M1.5 9.2C3.3 7.2 5.2 7.2 7 9.2C8.8 11.2 10.7 11.2 12.5 9.2C13.3 8.3 13.9 7.8 14.5 7.6"
                stroke="var(--color-ink)"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </svg>
          </span>
          <span className="font-semibold tracking-[-0.01em] text-[var(--color-ink)] text-[15px] leading-none shrink-0">
            ClimaGuard AI
          </span>
          <span
            className="h-3.5 w-px bg-[var(--color-divider)] shrink-0"
            aria-hidden="true"
          />
          <span className="text-[13px] text-[var(--color-ink-secondary)] truncate">
            Mumbai flood and cascade simulator
          </span>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          {(simLoading || planLoading) && (
            <span className="text-[12px] font-medium text-[var(--color-ink-secondary)]">
              Updating...
            </span>
          )}

          {/* Status chip */}
          {backendStatus === 'connecting' ? (
            <span className="text-[12px] font-medium px-2.5 py-1 rounded-full bg-[var(--color-raised)] text-[var(--color-ink-secondary)] flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-ink-secondary)]" />
              Connecting...
            </span>
          ) : backendStatus === 'live' ? (
            <span className="text-[12px] font-medium px-2.5 py-1 rounded-full bg-[var(--color-low-tint)] text-[var(--color-low)] flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-low)]" />
              Live backend
            </span>
          ) : (
            <span className="text-[12px] font-medium px-2.5 py-1 rounded-full bg-[var(--color-moderate-tint)] text-[var(--color-moderate)] flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-moderate)]" />
              Demo mode: cached scenarios
            </span>
          )}

          {/* Weather source chip (after click) */}
          {weatherInfo && (
            <span
              className={`text-[12px] font-medium px-2.5 py-1 rounded-full flex items-center gap-1.5 ${
                weatherInfo.source === 'live'
                  ? 'bg-[var(--color-accent-tint)] text-[var(--color-accent)]'
                  : 'bg-[var(--color-moderate-tint)] text-[var(--color-moderate)]'
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  weatherInfo.source === 'live'
                    ? 'bg-[var(--color-accent)]'
                    : 'bg-[var(--color-moderate)]'
                }`}
              />
              {weatherInfo.source === 'live'
                ? 'Weather: live'
                : 'Weather: recorded sample'}
            </span>
          )}
        </div>
      </header>

      {/* ── Error Banner (never crashes) ────────────────────────────────── */}
      {error && (
        <div
          role="alert"
          className="bg-[var(--color-severe-tint)] border-b border-[var(--color-divider)] text-[var(--color-severe)] px-5 py-2 text-[13px] flex items-center justify-between z-30 shrink-0"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={() => setError(null)}
            aria-label="Dismiss error"
            className="text-[var(--color-severe)] hover:opacity-75 font-medium px-2 min-h-[28px] rounded"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* ── Main 3-Column Layout ────────────────────────────────────────── */}
      <main className="flex-1 flex overflow-hidden min-h-0 relative">
        {/* Column 1: Left Controls (300px) */}
        <ControlPanel
          params={params}
          onChangeParams={handleParamsChange}
          mode={mode}
          onChangeMode={setMode}
          selectedZone={selectedZone}
          onChangeZone={setSelectedZone}
          zones={region?.zones || []}
          onFetchLiveWeather={handleFetchLiveWeather}
          liveWeatherLoading={liveWeatherLoading}
          activePreset={activePreset}
          onSelectPreset={handleSelectPreset}
          weatherSource={weatherInfo?.source || null}
        />

        {/* Column 2: Centre Map (Flexible) */}
        <MapView region={region} simulation={currentSim} />

        {/* Column 3: Right Panel (~420px, single clean surface) */}
        <aside className="w-[420px] min-w-[420px] max-w-[420px] h-full bg-[var(--color-surface)] border-l border-[var(--color-divider)] flex flex-col shrink-0 px-6 pt-5 pb-4 overflow-hidden select-none">
          {/* Hero block: 8% severity tint + 3px left accent bar */}
          <div
            className="space-y-3 rounded-r-[8px] px-4 py-3.5 shrink-0"
            style={{
              backgroundColor: heroBg,
              borderLeft: `3px solid ${heroColor}`,
            }}
          >
            <ThreatGauge risk={currentSim?.risk} />
            <CompareBar risk={currentSim?.risk} />
          </div>

          {/* Impact row */}
          <div className="py-5 border-b border-[var(--color-divider)] shrink-0">
            <MetricCards simulation={currentSim || undefined} />
          </div>

          {/* Plan panel fills remaining height with internal scroll */}
          <div className="flex-1 min-h-0 pt-5 flex flex-col overflow-hidden">
            <PlanPanel
              plan={plan || previousPlan.current}
              loading={planLoading || simLoading}
              mode={mode}
              error={planError}
              zoneStatus={selectedZoneStatus}
            />
          </div>

          {/* Disclaimer at bottom of right panel */}
          <p className="pt-3 mt-2 border-t border-[var(--color-divider)] text-[12px] text-[var(--color-ink-secondary)] leading-snug shrink-0">
            Simulation on a cached Mumbai network. Parameters are scenario assumptions.
          </p>
        </aside>
      </main>
    </div>
  );
};

export default App;
