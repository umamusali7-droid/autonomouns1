import type { ApprovalItem } from '../../types';
import { formatCurrency } from '../../utils/formatters';

interface ApprovalsSectionProps {
  approvals: ApprovalItem[];
  onApprovalDecision: (approvalId: string, decision: 'Approved' | 'On Hold') => void;
}

export function ApprovalsSection({
  approvals,
  onApprovalDecision,
}: ApprovalsSectionProps) {
  return (
    <section aria-label="Dual-control wire release queue" className="space-y-6">
      <div>
        <h1 className="font-display text-lg font-semibold text-slate-950 dark:text-white">
          Dual-Control Wire &amp; Release Queue
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Disbursements above $50,000.00 require secondary controller authorization before Fedwire or SWIFT settlement.
        </p>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl divide-y divide-slate-200 dark:divide-slate-800">
        {approvals.map((item) => (
          <div
            key={item.id}
            className="p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
          >
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span className="font-mono text-slate-700 dark:text-slate-300">{item.reference}</span>
                <span aria-hidden="true">·</span>
                <span>{item.entity}</span>
                <span aria-hidden="true">·</span>
                <span>{item.rail}</span>
                <span aria-hidden="true">·</span>
                <span>Requested by {item.requestedBy} ({item.submittedAt})</span>
              </div>
              <h2 className="font-display text-base font-semibold text-slate-950 dark:text-white">
                {item.beneficiary}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                {item.purpose}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 shrink-0">
              <div className="font-mono tabular-nums text-lg font-semibold text-slate-950 dark:text-white mr-2">
                {formatCurrency(item.amount)}
              </div>

              {item.state === 'Awaiting Dual Control' ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onApprovalDecision(item.id, 'On Hold')}
                    className="px-3.5 py-2 min-h-[40px] text-xs font-medium text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
                  >
                    Place on Hold
                  </button>
                  <button
                    type="button"
                    onClick={() => onApprovalDecision(item.id, 'Approved')}
                    className="px-4 py-2 min-h-[40px] text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-lg cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
                  >
                    Approve &amp; Release
                  </button>
                </div>
              ) : (
                <span
                  className={`text-xs font-medium ${
                    item.state === 'Approved'
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-amber-700 dark:text-amber-400'
                  }`}
                >
                  {item.state}
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
