import React from 'react';
import type { PlanResponse } from '../types';

interface PlanPanelProps {
  plan?: PlanResponse | null;
  loading?: boolean;
  mode?: 'authority' | 'citizen';
  error?: string | null;
}

const firstSentence = (text: string): string => {
  const match = text.match(/^.+?[.!?](?=\s|$)/);
  return match ? match[0].trim() : text.trim();
};

export const PlanPanel: React.FC<PlanPanelProps> = ({
  plan,
  loading = false,
  mode = 'authority',
  error = null,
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

  return (
    <div className="flex flex-col flex-1 min-h-0 overflow-hidden">
      {/* Header */}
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
          <div className="space-y-4">
            {plan.summary && (
              <p className="text-[14px] text-[var(--color-ink-secondary)] leading-relaxed">
                {firstSentence(plan.summary)}
              </p>
            )}

            <ol className="divide-y divide-[var(--color-divider)] border-t border-[var(--color-divider)]">
              {plan.actions &&
                plan.actions.map((act) => (
                  <li key={act.rank} className="py-3 flex items-start gap-3">
                    <span className="mt-0.5 flex-shrink-0 w-5 h-5 rounded-full bg-[var(--color-raised)] text-[var(--color-ink-secondary)] tabular-nums text-[12px] font-medium flex items-center justify-center">
                      {act.rank}
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="font-medium text-[14px] text-[var(--color-ink)] leading-snug">
                          {act.action}
                        </span>
                        {act.est_people > 0 && (
                          <span
                            className="tabular-nums text-[13px] text-[var(--color-ink-secondary)] shrink-0"
                            title={`${act.est_people.toLocaleString()} estimated people affected`}
                          >
                            {act.est_people >= 1000
                              ? `${Math.round(act.est_people / 1000)}k`
                              : act.est_people.toLocaleString()}
                          </span>
                        )}
                      </div>
                      <div className="text-[13px] text-[var(--color-ink-secondary)] mt-0.5 leading-snug">
                        {act.target}
                        {act.reason ? ` — ${act.reason}` : ''}
                      </div>
                    </div>
                  </li>
                ))}
            </ol>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="space-y-2">
              <div className="text-[14px] font-semibold text-[var(--color-ink)]">
                {plan.zone}
              </div>
              <p className="text-[14px] text-[var(--color-ink)] leading-relaxed bg-[var(--color-raised)] border-l-2 border-[var(--color-accent)] rounded-r-[8px] px-3.5 py-3">
                {plan.message.replace(/^[\u26A0-\u26FF\u{1F300}-\u{1FAFF}\uFE0F]+\s*/u, '')}
              </p>
            </div>

            <dl className="divide-y divide-[var(--color-divider)] border-t border-[var(--color-divider)] text-[13px]">
              <div className="py-2.5 grid grid-cols-[120px_1fr] gap-3 items-baseline">
                <dt className="text-[var(--color-ink-secondary)]">
                  Nearest hospital
                </dt>
                <dd className="text-[var(--color-ink)] font-medium">
                  {plan.facts?.nearest_hospital || 'None accessible'}
                </dd>
              </div>

              <div className="py-2.5 grid grid-cols-[120px_1fr] gap-3 items-baseline">
                <dt className="text-[var(--color-ink-secondary)]">
                  Nearest shelter
                </dt>
                <dd className="text-[var(--color-ink)] font-medium">
                  {plan.facts?.nearest_shelter || 'None designated'}
                </dd>
              </div>

              <div className="py-2.5 grid grid-cols-[120px_1fr] gap-3 items-baseline">
                <dt className="text-[var(--color-ink-secondary)]">
                  Closed roads
                </dt>
                <dd className="text-[var(--color-ink)]">
                  {plan.facts?.closed_roads && plan.facts.closed_roads.length > 0 ? (
                    <ul className="space-y-1">
                      {plan.facts.closed_roads.map((r, i) => (
                        <li key={i} className="leading-snug">
                          {r}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <span className="text-[var(--color-low)]">
                      No flooded road closures reported
                    </span>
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
