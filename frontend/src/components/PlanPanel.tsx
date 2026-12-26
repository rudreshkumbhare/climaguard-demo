import React, { useMemo, useState } from 'react';
import type { PlanResponse } from '../types';
import {
  IconAlertCircle,
  IconAlertTriangle,
  IconBarrier,
  IconCheckCircle,
  IconClipboardList,
  IconExitArrow,
  IconEye,
  IconGear,
  IconHospitalCross,
  IconHouse,
  IconInfo,
  IconPeople,
} from './Icons';

interface PlanPanelProps {
  plan?: PlanResponse | null;
  loading?: boolean;
  mode?: 'authority' | 'citizen';
  error?: string | null;
  zoneStatus?: 'OK' | 'REROUTED' | 'CUT_OFF';
}

type ActionCategory = 'medical' | 'evacuate' | 'shelter' | 'roads' | 'monitor' | 'other';

function actionKind(actionText: string): ActionCategory {
  const lower = actionText.toLowerCase();
  if (lower.includes('ambulance') || lower.includes('hospital')) return 'medical';
  if (lower.includes('evacuate')) return 'evacuate';
  if (lower.includes('shelter')) return 'shelter';
  if (lower.includes('close') || lower.includes('signpost') || lower.includes('road')) return 'roads';
  if (lower.includes('monitor')) return 'monitor';
  return 'other';
}

const CATEGORY_META: Record<
  ActionCategory,
  {
    label: string;
    color: string;
    tint: string;
    softTint: string;
    barColor: string;
    Icon: React.FC<{ size?: number; className?: string }>;
  }
> = {
  medical: {
    label: 'Medical',
    color: 'var(--color-blue)',
    tint: 'var(--color-blue-tint)',
    softTint: 'rgba(10, 132, 255, 0.1)',
    barColor: 'rgba(10, 132, 255, 0.6)',
    Icon: IconHospitalCross,
  },
  evacuate: {
    label: 'Evacuate',
    color: 'var(--color-red)',
    tint: 'var(--color-red-tint)',
    softTint: 'rgba(255, 69, 58, 0.1)',
    barColor: 'rgba(255, 69, 58, 0.6)',
    Icon: IconExitArrow,
  },
  shelter: {
    label: 'Shelter',
    color: 'var(--color-green)',
    tint: 'var(--color-green-tint)',
    softTint: 'rgba(48, 209, 88, 0.1)',
    barColor: 'rgba(48, 209, 88, 0.6)',
    Icon: IconHouse,
  },
  roads: {
    label: 'Roads',
    color: 'var(--color-orange)',
    tint: 'var(--color-orange-tint)',
    softTint: 'rgba(255, 159, 10, 0.1)',
    barColor: 'rgba(255, 159, 10, 0.6)',
    Icon: IconBarrier,
  },
  monitor: {
    label: 'Monitor',
    color: 'var(--color-monitor)',
    tint: 'var(--color-monitor-tint)',
    softTint: 'rgba(126, 154, 138, 0.1)',
    barColor: 'rgba(126, 154, 138, 0.6)',
    Icon: IconEye,
  },
  other: {
    label: 'Action',
    color: 'var(--color-ink-secondary)',
    tint: 'rgba(142, 142, 147, 0.14)',
    softTint: 'rgba(142, 142, 147, 0.08)',
    barColor: 'rgba(142, 142, 147, 0.6)',
    Icon: IconInfo,
  },
};

const FILTER_ORDER: ActionCategory[] = ['medical', 'evacuate', 'shelter', 'roads', 'monitor'];

const firstSentence = (text: string): string => {
  const match = text.match(/^.+?[.!?](?=\s|$)/);
  return match ? match[0].trim() : text.trim();
};

const formatCompactPeople = (count: number): string =>
  count >= 1000 ? `${Math.round(count / 1000)}k` : count.toLocaleString();

const getCitizenStatusMeta = (status: 'OK' | 'REROUTED' | 'CUT_OFF') => {
  if (status === 'CUT_OFF') {
    return {
      label: 'Cut off',
      color: 'var(--color-red)',
      tint: 'var(--color-red-tint)',
      softTint: 'rgba(255, 69, 58, 0.08)',
      Icon: IconAlertCircle,
    };
  }
  if (status === 'REROUTED') {
    return {
      label: 'Rerouting',
      color: 'var(--color-orange)',
      tint: 'var(--color-orange-tint)',
      softTint: 'rgba(255, 159, 10, 0.08)',
      Icon: IconAlertTriangle,
    };
  }
  return {
    label: 'Clear',
    color: 'var(--color-green)',
    tint: 'var(--color-green-tint)',
    softTint: 'rgba(48, 209, 88, 0.08)',
    Icon: IconCheckCircle,
  };
};

export const PlanPanel: React.FC<PlanPanelProps> = ({
  plan,
  loading = false,
  mode = 'authority',
  error = null,
  zoneStatus = 'OK',
}) => {
  const [activeFilter, setActiveFilter] = useState<ActionCategory | null>(null);

  const currentMode = mode || plan?.mode || 'authority';
  const isAuthorityMode = currentMode === 'authority';
  const isPlanModeMatch = plan && plan.mode === currentMode;

  const actions = plan && plan.mode === 'authority' ? plan.actions || [] : [];

  const maxPeople = useMemo(() => {
    let max = 0;
    for (const act of actions) {
      if (act.est_people > max) max = act.est_people;
    }
    return max;
  }, [actions]);

  const filteredActions = useMemo(() => {
    if (!activeFilter) return actions;
    return actions.filter((act) => actionKind(act.action) === activeFilter);
  }, [actions, activeFilter]);

  const topActionRank = actions.length > 0 ? actions[0].rank : null;

  if (loading && (!plan || !isPlanModeMatch)) {
    return (
      <div className="flex flex-col flex-1 min-h-0 overflow-hidden">
        <div className="flex items-center justify-between mb-3 shrink-0">
          <h2 className="text-[17px] font-semibold text-[var(--color-ink)] leading-tight flex items-center gap-2">
            <IconClipboardList size={16} className="text-[var(--color-blue)] shrink-0" />
            <span>{isAuthorityMode ? 'Action plan' : 'Safety advisory'}</span>
          </h2>
          <span className="text-[12px] text-[var(--color-ink-secondary)]">
            Loading...
          </span>
        </div>
        <div className="flex-1 flex items-center justify-center text-[13px] text-[var(--color-ink-secondary)]">
          {isAuthorityMode ? 'Generating response plan...' : 'Loading advisory...'}
        </div>
      </div>
    );
  }

  if (error && (!plan || !isPlanModeMatch)) {
    return (
      <div className="flex flex-col flex-1 min-h-0 overflow-hidden">
        <div className="flex items-center justify-between mb-3 shrink-0">
          <h2 className="text-[17px] font-semibold text-[var(--color-ink)] leading-tight flex items-center gap-2">
            <IconClipboardList size={16} className="text-[var(--color-blue)] shrink-0" />
            <span>{isAuthorityMode ? 'Action plan' : 'Safety advisory'}</span>
          </h2>
          <span className="text-[12px] font-medium px-2 py-0.5 rounded-full bg-[var(--color-severe-tint)] text-[var(--color-severe)]">
            Error
          </span>
        </div>
        <p className="text-[13px] text-[var(--color-severe)] leading-relaxed">
          Failed to load {isAuthorityMode ? 'action plan' : 'citizen advisory'}: {error}
        </p>
      </div>
    );
  }

  if (!plan) {
    return (
      <div className="flex flex-col flex-1 min-h-0 items-center justify-center text-[13px] text-[var(--color-ink-secondary)]">
        Plan will appear once simulation runs.
      </div>
    );
  }

  const isLLM = plan.source === 'llm';
  const statusMeta = getCitizenStatusMeta(zoneStatus);
  const StatusIcon = statusMeta.Icon;

  return (
    <div className="flex flex-col flex-1 min-h-0 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 mb-2.5 shrink-0">
        <h2 className="text-[17px] font-semibold text-[var(--color-ink)] leading-tight flex items-center gap-2">
          <IconClipboardList size={16} className="text-[var(--color-blue)] shrink-0" />
          <span>{plan.mode === 'authority' ? 'Action plan' : 'Safety advisory'}</span>
        </h2>
        <div className="flex items-center gap-2 shrink-0">
          {loading && (
            <span className="text-[12px] text-[var(--color-ink-secondary)]">
              Updating...
            </span>
          )}
          <span className="inline-flex items-center gap-1 text-[12px] font-medium px-2 py-0.5 rounded-full bg-[var(--color-raised)] text-[var(--color-ink-secondary)]">
            <IconGear size={12} className="shrink-0" />
            <span>{isLLM ? 'AI-assisted' : 'Rule-based'}</span>
          </span>
        </div>
      </div>

      {/* Inline error if refresh failed */}
      {error && (
        <p className="text-[12px] text-[var(--color-severe)] mb-2 shrink-0">
          Update failed: {error}
        </p>
      )}

      {/* Authority filter chips row above scrollable list */}
      {plan.mode === 'authority' && actions.length > 0 && (
        <div
          className="flex flex-wrap items-center gap-1.5 mb-3 shrink-0"
          role="group"
          aria-label="Filter actions by category"
        >
          {FILTER_ORDER.map((cat) => {
            const meta = CATEGORY_META[cat];
            const isSelected = activeFilter === cat;
            const ChipIcon = meta.Icon;
            return (
              <button
                key={cat}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setActiveFilter((prev) => (prev === cat ? null : cat))}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-[12px] font-medium transition-opacity"
                style={{
                  backgroundColor: isSelected ? meta.tint : 'var(--color-raised)',
                  color: isSelected ? meta.color : 'var(--color-ink-secondary)',
                  boxShadow: isSelected ? `inset 0 0 0 1px ${meta.color}` : 'none',
                }}
              >
                <span style={{ color: meta.color }} className="flex items-center">
                  <ChipIcon size={12} />
                </span>
                <span>{meta.label}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Scrollable list / content */}
      <div className="flex-1 min-h-0 overflow-y-auto pr-1">
        {plan.mode === 'authority' ? (
          <div className="space-y-3">
            {plan.summary && (
              <p className="text-[13px] text-[var(--color-ink-secondary)] leading-relaxed">
                {firstSentence(plan.summary)}
              </p>
            )}

            {filteredActions.length === 0 ? (
              <div className="py-6 text-center text-[13px] text-[var(--color-ink-secondary)]">
                No actions in this category.{' '}
                <button
                  type="button"
                  onClick={() => setActiveFilter(null)}
                  className="text-[var(--color-accent)] font-medium hover:underline"
                >
                  Clear filter
                </button>
              </div>
            ) : (
              <ol className="space-y-2.5 pb-1">
                {filteredActions.map((act) => {
                  const cat = actionKind(act.action);
                  const meta = CATEGORY_META[cat];
                  const CatIcon = meta.Icon;
                  const isTopPriority = act.rank === topActionRank;
                  const sharePct =
                    maxPeople > 0 && act.est_people > 0
                      ? Math.max(4, Math.min(100, Math.round((act.est_people / maxPeople) * 100)))
                      : 0;

                  return (
                    <li
                      key={act.rank}
                      className="rounded-r-[8px] px-3 py-2.5 space-y-2"
                      style={{
                        borderLeft: `3px solid ${meta.color}`,
                        backgroundColor: isTopPriority ? meta.softTint : 'transparent',
                      }}
                    >
                      <div className="flex items-start gap-2.5">
                        <span className="tabular-nums text-[12px] font-medium text-[var(--color-ink-secondary)] w-3.5 text-center mt-1 shrink-0">
                          {act.rank}
                        </span>

                        <span
                          className="w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-0.5"
                          style={{ backgroundColor: meta.tint, color: meta.color }}
                        >
                          <CatIcon size={15} />
                        </span>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <span
                              className={`font-medium text-[var(--color-ink)] leading-snug ${
                                isTopPriority ? 'text-[15px]' : 'text-[13.5px]'
                              }`}
                            >
                              {act.action}
                            </span>
                            {act.est_people > 0 && (
                              <span
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[var(--color-raised)] text-[var(--color-ink-secondary)] tabular-nums text-[12px] shrink-0"
                                title={`${act.est_people.toLocaleString()} estimated people affected`}
                              >
                                <IconPeople size={12} />
                                <span>{formatCompactPeople(act.est_people)}</span>
                              </span>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-1.5 mt-1">
                            {isTopPriority && (
                              <span
                                className="text-[11px] font-semibold px-1.5 py-0.5 rounded-[5px]"
                                style={{ backgroundColor: meta.tint, color: meta.color }}
                              >
                                Top priority
                              </span>
                            )}
                            <span
                              className="inline-flex items-center gap-1 text-[11px] font-medium px-1.5 py-0.5 rounded-full"
                              style={{ backgroundColor: meta.tint, color: meta.color }}
                            >
                              <span>{meta.label}</span>
                            </span>
                          </div>

                          <div className="text-[12.5px] text-[var(--color-ink-secondary)] mt-1 leading-snug">
                            {act.target}
                            {act.reason ? ` — ${act.reason}` : ''}
                          </div>
                        </div>
                      </div>

                      {/* Thin share-of-max-population bar */}
                      <div className="pl-[52px]">
                        <div className="h-[3px] w-full rounded-full bg-[var(--color-raised)] overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-300"
                            style={{
                              width: `${sharePct}%`,
                              backgroundColor: meta.barColor,
                            }}
                          />
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ol>
            )}
          </div>
        ) : (
          <div className="space-y-5 pb-1">
            {/* Message callout with status-tinted bg, 3px left bar, and status pill */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="text-[15px] font-semibold text-[var(--color-ink)]">
                  {plan.zone}
                </div>
                <span
                  className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[12px] font-medium shrink-0"
                  style={{ backgroundColor: statusMeta.tint, color: statusMeta.color }}
                >
                  <StatusIcon size={13} />
                  <span>{statusMeta.label}</span>
                </span>
              </div>
              <p
                className="text-[13.5px] text-[var(--color-ink)] leading-relaxed rounded-r-[8px] px-3.5 py-3"
                style={{
                  backgroundColor: statusMeta.softTint,
                  borderLeft: `3px solid ${statusMeta.color}`,
                }}
              >
                {plan.message.replace(/^[\u26A0-\u26FF\u{1F300}-\u{1FAFF}\uFE0F]+\s*/u, '')}
              </p>
            </div>

            {/* Three facts with coloured icon chips */}
            <dl className="space-y-3 text-[13px]">
              <div className="flex items-start gap-3">
                <span
                  className="w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-0.5"
                  style={{
                    backgroundColor: 'var(--color-blue-tint)',
                    color: 'var(--color-blue)',
                  }}
                >
                  <IconHospitalCross size={14} />
                </span>
                <div className="min-w-0">
                  <dt className="text-[12px] text-[var(--color-ink-secondary)]">
                    Nearest hospital
                  </dt>
                  <dd className="text-[var(--color-ink)] font-medium mt-0.5">
                    {plan.facts?.nearest_hospital || 'None accessible'}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <span
                  className="w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-0.5"
                  style={{
                    backgroundColor: 'var(--color-green-tint)',
                    color: 'var(--color-green)',
                  }}
                >
                  <IconHouse size={14} />
                </span>
                <div className="min-w-0">
                  <dt className="text-[12px] text-[var(--color-ink-secondary)]">
                    Nearest shelter
                  </dt>
                  <dd className="text-[var(--color-ink)] font-medium mt-0.5">
                    {plan.facts?.nearest_shelter || 'None designated'}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <span
                  className="w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-0.5"
                  style={{
                    backgroundColor: 'var(--color-orange-tint)',
                    color: 'var(--color-orange)',
                  }}
                >
                  <IconBarrier size={14} />
                </span>
                <div className="min-w-0">
                  <dt className="text-[12px] text-[var(--color-ink-secondary)]">
                    Closed roads
                  </dt>
                  <dd className="text-[var(--color-ink)] mt-0.5">
                    {plan.facts?.closed_roads && plan.facts.closed_roads.length > 0 ? (
                      <ul className="space-y-1">
                        {plan.facts.closed_roads.map((r, i) => (
                          <li key={i} className="leading-snug">
                            {r}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <span>No flooded road closures reported</span>
                    )}
                  </dd>
                </div>
              </div>
            </dl>
          </div>
        )}
      </div>
    </div>
  );
};
