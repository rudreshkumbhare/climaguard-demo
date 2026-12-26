import React from 'react';
import type { PlanResponse } from '../types';

interface PlanPanelProps {
  plan?: PlanResponse | null;
  loading?: boolean;
  mode?: 'authority' | 'citizen';
  error?: string | null;
}

export const PlanPanel: React.FC<PlanPanelProps> = ({
  plan,
  loading = false,
  mode = 'authority',
  error = null,
}) => {
  const currentMode = mode || plan?.mode || 'authority';
  const isAuthorityMode = currentMode === 'authority';
  const isPlanModeMatch = plan && plan.mode === currentMode;

  // 1. Loading state when there is no matching plan yet
  if (loading && (!plan || !isPlanModeMatch)) {
    return (
      <div className="bg-[var(--color-surface)] rounded-[8px] p-3.5 border border-[var(--color-border)] shadow-card flex flex-col flex-1 min-h-0 overflow-hidden">
        <div className="flex items-center justify-between mb-2.5 pb-2 border-b border-[var(--color-border)] shrink-0">
          <span className="section-label">
            {isAuthorityMode ? 'Authority action plan' : 'Citizen safety advisory'}
          </span>
          <span className="text-[11px] font-medium px-2 py-0.5 rounded-[5px] border bg-[var(--color-surface-muted)] text-[var(--color-ink-secondary)] border-[var(--color-border)]">
            Loading...
          </span>
        </div>
        <div className="flex-1 flex items-center justify-center py-6 text-[12px] text-[var(--color-ink-secondary)]">
          {isAuthorityMode ? 'Generating response plan...' : 'Loading advisory...'}
        </div>
      </div>
    );
  }

  // 2. Visible error state when request fails and no matching plan is available
  if (error && (!plan || !isPlanModeMatch)) {
    return (
      <div className="bg-[var(--color-surface)] rounded-[8px] p-3.5 border border-[var(--color-border)] shadow-card flex flex-col flex-1 min-h-0 overflow-hidden">
        <div className="flex items-center justify-between mb-2.5 pb-2 border-b border-[var(--color-border)] shrink-0">
          <span className="section-label">
            {isAuthorityMode ? 'Authority action plan' : 'Citizen safety advisory'}
          </span>
          <span className="text-[11px] font-medium px-2 py-0.5 rounded-[5px] border bg-[var(--color-severe-tint)] text-[var(--color-severe)] border-[var(--color-severe-border)]">
            Error
          </span>
        </div>
        <div className="bg-[var(--color-severe-tint)] border border-[var(--color-severe-border)] rounded-[6px] p-3 text-[12px] text-[var(--color-severe)] space-y-1">
          <div className="font-semibold">
            Failed to load {isAuthorityMode ? 'action plan' : 'citizen advisory'}
          </div>
          <div className="text-[11px]">{error}</div>
        </div>
      </div>
    );
  }

  // 3. Fallback when simulation has not run yet
  if (!plan) {
    return (
      <div className="bg-[var(--color-surface)] rounded-[8px] p-3.5 border border-[var(--color-border)] shadow-card text-[12px] text-[var(--color-ink-secondary)] flex flex-col flex-1 min-h-0 items-center justify-center">
        Plan will appear once simulation runs.
      </div>
    );
  }

  const isLLM = plan.source === 'llm';

  return (
    <div className="bg-[var(--color-surface)] rounded-[8px] p-3.5 border border-[var(--color-border)] shadow-card flex flex-col flex-1 min-h-0 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 mb-2.5 pb-2 border-b border-[var(--color-border)] shrink-0">
        <span className="section-label">
          {plan.mode === 'authority' ? 'Authority action plan' : 'Citizen safety advisory'}
        </span>
        <div className="flex items-center gap-2 shrink-0">
          {loading && (
            <span className="text-[11px] font-medium text-[var(--color-accent)]">
              Updating...
            </span>
          )}
          {/* Flat neutral chip */}
          <span className="text-[11px] font-medium px-2 py-0.5 rounded-[5px] border bg-[var(--color-surface-muted)] text-[var(--color-ink-secondary)] border-[var(--color-border)]">
            {isLLM ? 'AI-assisted' : 'Rule-based'}
          </span>
        </div>
      </div>

      {/* Inline error banner if refresh failed while showing previous plan */}
      {error && (
        <div className="bg-[var(--color-severe-tint)] border border-[var(--color-severe-border)] rounded-[6px] px-2.5 py-2 text-[11px] text-[var(--color-severe)] mb-2 shrink-0">
          <span className="font-semibold">Update failed:</span> {error}
        </div>
      )}

      {/* Internal scrollable content */}
      <div className="flex-1 min-h-0 overflow-y-auto space-y-3 pr-1">
        {plan.mode === 'authority' ? (
          <>
            {plan.summary && (
              <p className="text-[12px] text-[var(--color-ink-secondary)] leading-relaxed border-b border-[var(--color-border)] pb-2.5">
                {plan.summary}
              </p>
            )}

            <div className="space-y-2">
              <div className="section-label">Ranked response checklist</div>
              <ol className="divide-y divide-[var(--color-border)] border-t border-b border-[var(--color-border)]">
                {plan.actions &&
                  plan.actions.map((act) => (
                    <li key={act.rank} className="py-2.5 flex items-start gap-2.5">
                      <span className="mt-0.5 flex-shrink-0 w-5 h-5 rounded-full border border-[var(--color-accent)] text-[var(--color-accent)] bg-[var(--color-surface)] font-numeric text-[11px] font-medium flex items-center justify-center">
                        {act.rank}
                      </span>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="font-semibold text-[12px] text-[var(--color-ink)] leading-snug">
                            {act.action}
                          </span>
                          {act.est_people > 0 && (
                            <span
                              className="font-numeric text-[11px] font-medium text-[var(--color-ink-secondary)] shrink-0"
                              title={`${act.est_people.toLocaleString()} estimated people affected`}
                            >
                              {act.est_people >= 1000
                                ? `${Math.round(act.est_people / 1000)}k`
                                : act.est_people.toLocaleString()}
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-[var(--color-ink-secondary)] mt-0.5 leading-snug">
                          <span className="font-medium text-[var(--color-ink)]">
                            {act.target}
                          </span>
                          {act.reason ? ` — ${act.reason}` : ''}
                        </div>
                      </div>
                    </li>
                  ))}
              </ol>
            </div>
          </>
        ) : (
          <>
            {/* Zone heading & message in light teal-tint callout box */}
            <div className="space-y-1.5">
              <h2 className="text-[14px] font-semibold text-[var(--color-ink)] leading-tight">
                {plan.zone}
              </h2>
              <div className="bg-[var(--color-accent-tint)] border border-[var(--color-accent-border)] p-3 rounded-[8px] text-[12px] text-[var(--color-ink)] leading-relaxed">
                <p>{plan.message.replace(/^[\u26A0-\u26FF\u{1F300}-\u{1FAFF}\uFE0F]+\s*/u, '')}</p>
              </div>
            </div>

            {/* Clean two-column definition list for zone facts */}
            <div className="space-y-1.5 pt-1">
              <div className="section-label">Key facts</div>
              <dl className="divide-y divide-[var(--color-border)] border-t border-b border-[var(--color-border)] text-[12px]">
                <div className="py-2 grid grid-cols-[120px_1fr] gap-3 items-baseline">
                  <dt className="text-[var(--color-ink-secondary)] font-medium">
                    Nearest hospital
                  </dt>
                  <dd className="text-[var(--color-ink)] font-medium">
                    {plan.facts?.nearest_hospital || 'None accessible'}
                  </dd>
                </div>

                <div className="py-2 grid grid-cols-[120px_1fr] gap-3 items-baseline">
                  <dt className="text-[var(--color-ink-secondary)] font-medium">
                    Nearest shelter
                  </dt>
                  <dd className="text-[var(--color-ink)] font-medium">
                    {plan.facts?.nearest_shelter || 'None designated'}
                  </dd>
                </div>

                <div className="py-2 grid grid-cols-[120px_1fr] gap-3 items-baseline">
                  <dt className="text-[var(--color-ink-secondary)] font-medium">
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
          </>
        )}
      </div>
    </div>
  );
};
