import React from 'react';
import type { PlanResponse } from '../types';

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
  { label: string; color: string; bg18: string; bg8: string }
> = {
  medical: {
    label: 'Medical',
    color: 'var(--color-blue)',
    bg18: 'rgba(10, 132, 255, 0.18)',
    bg8: 'rgba(10, 132, 255, 0.08)',
  },
  evacuate: {
    label: 'Evacuate',
    color: 'var(--color-red)',
    bg18: 'rgba(255, 69, 58, 0.18)',
    bg8: 'rgba(255, 69, 58, 0.08)',
  },
  shelter: {
    label: 'Shelter',
    color: 'var(--color-green)',
    bg18: 'rgba(48, 209, 88, 0.18)',
    bg8: 'rgba(48, 209, 88, 0.08)',
  },
  roads: {
    label: 'Roads',
    color: 'var(--color-orange)',
    bg18: 'rgba(255, 159, 10, 0.18)',
    bg8: 'rgba(255, 159, 10, 0.08)',
  },
  monitor: {
    label: 'Monitor',
    color: 'var(--color-ink-secondary)',
    bg18: 'rgba(142, 142, 147, 0.18)',
    bg8: 'rgba(142, 142, 147, 0.08)',
  },
  other: {
    label: 'Action',
    color: 'var(--color-ink-secondary)',
    bg18: 'rgba(142, 142, 147, 0.18)',
    bg8: 'rgba(142, 142, 147, 0.08)',
  },
};

function shortName(text: string): string {
  return text
    .replace(/Lokmanya Tilak Municipal General Hospital \(Sion Hospital\)/g, 'Sion Hospital')
    .replace(/K\.\s*J\.\s*Somaiya Hospital & Research Centre/g, 'KJ Somaiya');
}

function cleanReason(text: string): string {
  return text
    .replace(/[;,]?\s*\b[\d,]+\s+residents?\s+affected\s*\.?$/i, '')
    .trim();
}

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
    };
  }
  if (status === 'REROUTED') {
    return {
      label: 'Rerouting',
      color: 'var(--color-orange)',
      tint: 'var(--color-orange-tint)',
    };
  }
  return {
    label: 'Clear',
    color: 'var(--color-green)',
    tint: 'var(--color-green-tint)',
  };
};

const factIconProps = {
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

export const PlanPanel: React.FC<PlanPanelProps> = ({
  plan,
  loading = false,
  mode = 'authority',
  error = null,
  zoneStatus = 'OK',
}) => {
  const currentMode = mode || plan?.mode || 'authority';
  const isAuthorityMode = currentMode === 'authority';
  const isPlanModeMatch = plan && plan.mode === currentMode;

  if (loading && (!plan || !isPlanModeMatch)) {
    return (
      <div className="flex flex-col flex-1 min-h-0 overflow-hidden">
        <div className="flex items-center justify-between mb-3 shrink-0">
          <h2 className="text-[17px] font-semibold text-[var(--color-ink)] leading-tight">
            {isAuthorityMode ? 'Action plan' : 'Safety advisory'}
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
          <h2 className="text-[17px] font-semibold text-[var(--color-ink)] leading-tight">
            {isAuthorityMode ? 'Action plan' : 'Safety advisory'}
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

  return (
    <div className="flex flex-col flex-1 min-h-0 overflow-hidden">
      {/* Header (plain text section title) */}
      <div className="flex items-center justify-between gap-2 mb-3 shrink-0">
        <h2 className="text-[17px] font-semibold text-[var(--color-ink)] leading-tight">
          {plan.mode === 'authority' ? 'Action plan' : 'Safety advisory'}
        </h2>
        <div className="flex items-center gap-2 shrink-0">
          {loading && (
            <span className="text-[12px] text-[var(--color-ink-secondary)]">
              Updating...
            </span>
          )}
          <span className="text-[12px] font-medium px-2 py-0.5 rounded-full bg-[var(--color-raised)] text-[var(--color-ink-secondary)]">
            {isLLM ? 'AI-assisted' : 'Rule-based'}
          </span>
        </div>
      </div>

      {/* Inline error if refresh failed */}
      {error && (
        <p className="text-[12px] text-[var(--color-severe)] mb-2 shrink-0">
          Update failed: {error}
        </p>
      )}

      {/* Scrollable list / content */}
      <div className="flex-1 min-h-0 overflow-y-auto pr-1">
        {plan.mode === 'authority' ? (
          <div className="space-y-3">
            {plan.summary && (
              <p
                className="text-[13px] text-[var(--color-ink-secondary)] leading-relaxed"
                style={{ overflowWrap: 'anywhere' }}
              >
                {shortName(firstSentence(plan.summary))}
              </p>
            )}

            <ol className="pb-1">
              {plan.actions &&
                plan.actions.map((act, index) => {
                  const meta = CATEGORY_META[actionKind(act.action)];
                  const isFirst = index === 0;
                  const displayTarget = shortName(act.target || '');
                  const displayReason = cleanReason(shortName(act.reason || ''));
                  const detailText =
                    displayTarget && displayReason
                      ? `${displayTarget}: ${displayReason}`
                      : displayTarget || displayReason;

                  return (
                    <li
                      key={act.rank}
                      className={`grid grid-cols-[32px_minmax(0,1fr)_64px] gap-x-2 items-start ${
                        isFirst
                          ? 'rounded-[12px] p-3 mb-1'
                          : index === 1
                          ? 'py-3.5'
                          : 'py-3.5 border-t border-[var(--color-divider)]'
                      }`}
                      style={isFirst ? { backgroundColor: meta.bg8 } : undefined}
                    >
                      {/* Column 1: 32px rank badge */}
                      <div className="flex justify-start pt-0.5">
                        <span
                          className="w-6 h-6 rounded-full flex items-center justify-center text-[12px] font-semibold tabular-nums leading-none"
                          style={{
                            backgroundColor: meta.bg18,
                            color: meta.color,
                          }}
                        >
                          {act.rank}
                        </span>
                      </div>

                      {/* Column 2: flexible text column (no truncation) */}
                      <div className="min-w-0 space-y-0.5" style={{ overflowWrap: 'anywhere' }}>
                        <div className="text-[15px] font-semibold text-[var(--color-ink)] leading-snug">
                          {shortName(act.action)}
                        </div>
                        <div
                          className="text-[12px] font-medium leading-snug flex flex-wrap items-center gap-x-2"
                          style={{ color: meta.color }}
                        >
                          <span>{meta.label}</span>
                          {isFirst && (
                            <span className="text-[12px] font-medium">
                              · Top priority
                            </span>
                          )}
                        </div>
                        {detailText && (
                          <div className="text-[13px] text-[var(--color-ink-secondary)] leading-snug pt-0.5">
                            {detailText}
                          </div>
                        )}
                      </div>

                      {/* Column 3: 64px people column, right-aligned */}
                      <div className="text-right pt-0.5">
                        {act.est_people > 0 && (
                          <>
                            <div className="text-[15px] font-semibold text-[var(--color-ink)] tabular-nums leading-tight">
                              {formatCompactPeople(act.est_people)}
                            </div>
                            <div className="text-[11px] text-[var(--color-ink-secondary)] leading-tight mt-0.5">
                              people
                            </div>
                          </>
                        )}
                      </div>
                    </li>
                  );
                })}
            </ol>
          </div>
        ) : (
          <div className="space-y-5 pb-1">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="text-[14px] font-semibold text-[var(--color-ink)]">
                  {shortName(plan.zone)}
                </div>
                <span
                  className="px-2.5 py-0.5 rounded-full text-[12px] font-medium shrink-0"
                  style={{ backgroundColor: statusMeta.tint, color: statusMeta.color }}
                >
                  {statusMeta.label}
                </span>
              </div>
              <p
                className="text-[14px] text-[var(--color-ink)] leading-relaxed bg-[var(--color-raised)] rounded-r-[8px] px-3.5 py-3"
                style={{
                  borderLeft: `3px solid ${statusMeta.color}`,
                  overflowWrap: 'anywhere',
                }}
              >
                {shortName(
                  plan.message.replace(/^[\u26A0-\u26FF\u{1F300}-\u{1FAFF}\uFE0F]+\s*/u, '')
                )}
              </p>
            </div>

            <dl className="divide-y divide-[var(--color-divider)] border-t border-[var(--color-divider)] text-[13px]">
              <div className="py-2.5 grid grid-cols-[136px_1fr] gap-3 items-baseline">
                <dt className="text-[var(--color-ink-secondary)] flex items-center gap-1.5">
                  <span style={{ color: 'var(--color-blue)' }} className="flex items-center">
                    <svg {...factIconProps}>
                      <path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6V3z" />
                    </svg>
                  </span>
                  <span>Nearest hospital</span>
                </dt>
                <dd
                  className="text-[var(--color-ink)] font-medium"
                  style={{ overflowWrap: 'anywhere' }}
                >
                  {plan.facts?.nearest_hospital
                    ? shortName(plan.facts.nearest_hospital)
                    : 'None accessible'}
                </dd>
              </div>

              <div className="py-2.5 grid grid-cols-[136px_1fr] gap-3 items-baseline">
                <dt className="text-[var(--color-ink-secondary)] flex items-center gap-1.5">
                  <span style={{ color: 'var(--color-green)' }} className="flex items-center">
                    <svg {...factIconProps}>
                      <path d="M3 10.5L12 3l9 7.5" />
                      <path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5" />
                      <path d="M9.5 21v-6h5v6" />
                    </svg>
                  </span>
                  <span>Nearest shelter</span>
                </dt>
                <dd
                  className="text-[var(--color-ink)] font-medium"
                  style={{ overflowWrap: 'anywhere' }}
                >
                  {plan.facts?.nearest_shelter
                    ? shortName(plan.facts.nearest_shelter)
                    : 'None designated'}
                </dd>
              </div>

              <div className="py-2.5 grid grid-cols-[136px_1fr] gap-3 items-baseline">
                <dt className="text-[var(--color-ink-secondary)] flex items-center gap-1.5">
                  <span style={{ color: 'var(--color-orange)' }} className="flex items-center">
                    <svg {...factIconProps}>
                      <rect x="2" y="7" width="20" height="7" rx="1.5" />
                      <line x1="6" y1="14" x2="6" y2="20" />
                      <line x1="18" y1="14" x2="18" y2="20" />
                      <line x1="8" y1="7" x2="5.5" y2="14" />
                      <line x1="14" y1="7" x2="11.5" y2="14" />
                      <line x1="19.5" y1="7" x2="17" y2="14" />
                    </svg>
                  </span>
                  <span>Closed roads</span>
                </dt>
                <dd
                  className="text-[var(--color-ink)]"
                  style={{ overflowWrap: 'anywhere' }}
                >
                  {plan.facts?.closed_roads && plan.facts.closed_roads.length > 0 ? (
                    <ul className="space-y-1">
                      {plan.facts.closed_roads.map((r, i) => (
                        <li key={i} className="leading-snug">
                          {shortName(r)}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <span>No flooded road closures reported</span>
                  )}
                </dd>
              </div>
            </dl>
          </div>
        )}
      </div>
    </div>
  );
};
