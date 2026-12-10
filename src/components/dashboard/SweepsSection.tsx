import { useState } from 'react';
import { Plus } from 'lucide-react';
import type { SweepRule } from '../../types';
import { formatCurrency } from '../../utils/formatters';

interface SweepsSectionProps {
  sweepRules: SweepRule[];
  onToggleSweep: (id: string) => void;
  onAddSweepRule: (rule: Omit<SweepRule, 'id' | 'lastExecuted' | 'totalSweptYtd'>) => void;
}

export function SweepsSection({
  sweepRules,
  onToggleSweep,
  onAddSweepRule,
}: SweepsSectionProps) {
  const [showNewSweepForm, setShowNewSweepForm] = useState(false);
  const [sweepName, setSweepName] = useState('');
  const [sweepThreshold, setSweepThreshold] = useState('2500000');
  const [sweepCadence, setSweepCadence] = useState<SweepRule['cadence']>('Daily 17:00 EST');
  const [formError, setFormError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const threshold = Number(sweepThreshold);
    if (!sweepName.trim()) {
      setFormError('Enter a descriptive rule name.');
      return;
    }
    if (!Number.isFinite(threshold) || threshold < 10000) {
      setFormError('Buffer floor must be at least $10,000.');
      return;
    }
    setFormError(null);
    onAddSweepRule({
      name: sweepName.trim(),
      sourceAccount: 'JPMorgan Operating (•• 4812)',
      destinationAccount: 'Treasury Reserve Sweep (•• 9034)',
      thresholdAmount: threshold,
      targetYieldPct: 4.82,
      cadence: sweepCadence,
      enabled: true,
    });
    setSweepName('');
    setShowNewSweepForm(false);
  };

  return (
    <section aria-label="Automated liquidity sweep rules" className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-lg font-semibold text-slate-950 dark:text-white">
            Automated Liquidity Sweep Rules
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Configure operating cash buffers and automatically transfer excess funds into overnight T-bill ladders.
          </p>
        </div>
        <button
          type="button"
          aria-expanded={showNewSweepForm}
          onClick={() => setShowNewSweepForm((prev) => !prev)}
          className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-lg self-start whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{showNewSweepForm ? 'Close Builder' : 'Add Sweep Rule'}</span>
        </button>
      </div>

      {showNewSweepForm && (
        <form
          onSubmit={handleSubmit}
          noValidate
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-4"
        >
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
            <div className="md:col-span-2">
              <label htmlFor="sweep-rule-name" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Rule Name
              </label>
              <input
                id="sweep-rule-name"
                type="text"
                maxLength={120}
                value={sweepName}
                onChange={(e) => setSweepName(e.target.value)}
                aria-invalid={Boolean(formError && !sweepName.trim())}
                placeholder="e.g. Overnight Operating Buffer Sweep"
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-700"
              />
            </div>
            <div>
              <label htmlFor="sweep-threshold" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Buffer Floor (USD)
              </label>
              <input
                id="sweep-threshold"
                type="number"
                min="10000"
                step="10000"
                value={sweepThreshold}
                onChange={(e) => setSweepThreshold(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-700"
              />
            </div>
            <div className="flex gap-2">
              <div className="flex-1">
                <label htmlFor="sweep-cadence" className="sr-only">
                  Sweep Cadence
                </label>
                <select
                  id="sweep-cadence"
                  value={sweepCadence}
                  onChange={(e) => setSweepCadence(e.target.value as SweepRule['cadence'])}
                  className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-700"
                >
                  <option value="Daily 17:00 EST">Daily 17:00 EST</option>
                  <option value="Weekly Friday">Weekly Friday</option>
                  <option value="Threshold Triggered">Threshold Triggered</option>
                </select>
              </div>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg whitespace-nowrap cursor-pointer"
              >
                Save
              </button>
            </div>
          </div>
          {formError && (
            <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400">
              {formError}
            </p>
          )}
        </form>
      )}

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl divide-y divide-slate-200 dark:divide-slate-800">
        {sweepRules.map((rule) => (
          <div
            key={rule.id}
            className="p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
          >
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="font-display text-base font-semibold text-slate-950 dark:text-white">
                  {rule.name}
                </h2>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  {rule.enabled ? 'Active' : 'Paused'}
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                {rule.sourceAccount} &rarr; {rule.destinationAccount} · {rule.cadence}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Last executed {rule.lastExecuted} · Swept YTD:{' '}
                <span className="font-mono tabular-nums text-slate-800 dark:text-slate-200">
                  {formatCurrency(rule.totalSweptYtd)}
                </span>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-6 shrink-0">
              <div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">Operating Floor</div>
                <div className="font-mono tabular-nums text-sm font-semibold text-slate-950 dark:text-white">
                  {formatCurrency(rule.thresholdAmount)}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">Target APY</div>
                <div className="font-mono tabular-nums text-sm font-semibold text-emerald-700 dark:text-emerald-400">
                  {rule.targetYieldPct.toFixed(2)}%
                </div>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={rule.enabled}
                aria-label={`Toggle ${rule.name}`}
                onClick={() => onToggleSweep(rule.id)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900 ${
                  rule.enabled ? 'bg-blue-700 dark:bg-blue-600' : 'bg-slate-300 dark:bg-slate-700'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    rule.enabled ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
