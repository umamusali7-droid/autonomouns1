import type {
  DateRangeKey,
  LedgerTransaction,
  TreasuryAccount,
} from '../../types';
import { CASH_FLOW_SERIES } from '../../data/treasuryData';
import { formatCurrency } from '../../utils/formatters';
import { CashFlowChart } from '../CashFlowChart';
import { StatusBadge } from './StatusBadge';

interface OverviewSectionProps {
  totalCashUsdEquivalent: number;
  pendingApprovalsVolume: number;
  pendingApprovalsCount: number;
  reconciledPct: number;
  transactions: LedgerTransaction[];
  accounts: TreasuryAccount[];
  chartRange: DateRangeKey;
  onChartRangeChange: (range: DateRangeKey) => void;
  isLoading: boolean;
  onSelectTransaction: (id: string) => void;
  onViewAllTransactions: () => void;
}

export function OverviewSection({
  totalCashUsdEquivalent,
  pendingApprovalsVolume,
  pendingApprovalsCount,
  reconciledPct,
  transactions,
  accounts,
  chartRange,
  onChartRangeChange,
  isLoading,
  onSelectTransaction,
  onViewAllTransactions,
}: OverviewSectionProps) {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <h1 className="font-display text-xl font-semibold text-slate-950 dark:text-white">
            Treasury Cash Position Overview
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
            Consolidated liquidity across global commercial vaults and settlement rails.
          </p>
        </div>
      </div>

      {/* KPI Summary Grid */}
      <section aria-label="Treasury key metrics" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            Consolidated Cash (USD Equiv.)
          </div>
          <div className="mt-2 font-mono tabular-nums text-2xl font-semibold text-slate-950 dark:text-white">
            {formatCurrency(totalCashUsdEquivalent)}
          </div>
          <div className="mt-2 text-xs text-emerald-700 dark:text-emerald-400">
            +1.42% vs prior close
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            Pending Dual-Control Queue
          </div>
          <div className="mt-2 font-mono tabular-nums text-2xl font-semibold text-slate-950 dark:text-white">
            {formatCurrency(pendingApprovalsVolume)}
          </div>
          <div className="mt-2 text-xs text-slate-600 dark:text-slate-400">
            {pendingApprovalsCount} {pendingApprovalsCount === 1 ? 'release awaiting' : 'releases awaiting'} sign-off
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            Treasury Sweep Yield (MTD)
          </div>
          <div className="mt-2 font-mono tabular-nums text-2xl font-semibold text-slate-950 dark:text-white">
            $164,820.25
          </div>
          <div className="mt-2 text-xs text-slate-600 dark:text-slate-400">
            4.82% weighted average APY
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            Ledger Reconciliation Rate
          </div>
          <div className="mt-2 font-mono tabular-nums text-2xl font-semibold text-slate-950 dark:text-white">
            {reconciledPct.toFixed(1)}%
          </div>
          <div className="mt-2 text-xs text-slate-600 dark:text-slate-400">
            {transactions.filter((t) => !t.reconciled).length} entries open for review
          </div>
        </div>
      </section>

      {/* Cash-Flow Chart + Operating Accounts */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-8">
          <CashFlowChart
            data={CASH_FLOW_SERIES[chartRange]}
            range={chartRange}
            onRangeChange={onChartRangeChange}
          />
        </div>

        <div className="xl:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-base font-semibold text-slate-950 dark:text-white">
                Connected Bank Vaults
              </h2>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {accounts.length} active
              </span>
            </div>

            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {accounts.map((acc) => (
                <div key={acc.id} className="py-3.5 first:pt-1 last:pb-0">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                      {acc.institution}
                    </span>
                    <span className="font-mono tabular-nums text-sm font-semibold text-slate-950 dark:text-white shrink-0">
                      {formatCurrency(acc.balance, acc.currency)}
                    </span>
                  </div>
                  <div className="mt-1 flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="truncate">
                      {acc.accountName} · <span className="font-mono">{acc.mask}</span>
                    </span>
                    <span
                      className={`font-mono tabular-nums shrink-0 ${
                        acc.dailyChangePct >= 0
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-red-600 dark:text-red-400'
                      }`}
                    >
                      {acc.dailyChangePct >= 0 ? '+' : ''}
                      {acc.dailyChangePct.toFixed(2)}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Recent Ledger Activity */}
      <section aria-label="Recent ledger entries" className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="px-5 sm:px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
          <h2 className="font-display text-base font-semibold text-slate-950 dark:text-white">
            Recent Ledger Entries
          </h2>
          <button
            type="button"
            onClick={onViewAllTransactions}
            className="text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 rounded px-1 py-0.5"
          >
            View all {transactions.length} transactions
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 bg-slate-50/70 dark:bg-slate-900/70">
                <th scope="col" className="py-2.5 px-5 font-medium">Reference</th>
                <th scope="col" className="py-2.5 px-4 font-medium">Counterparty</th>
                <th scope="col" className="py-2.5 px-4 font-medium">Entity</th>
                <th scope="col" className="py-2.5 px-4 font-medium">Rail</th>
                <th scope="col" className="py-2.5 px-4 font-medium">Status</th>
                <th scope="col" className="py-2.5 px-5 font-medium text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-sm">
              {isLoading
                ? Array.from({ length: 5 }).map((_, idx) => (
                    <tr key={idx} className="h-11">
                      <td colSpan={6} className="px-5 py-2.5">
                        <div className="h-5 bg-slate-100 dark:bg-slate-800 rounded animate-pulse" />
                      </td>
                    </tr>
                  ))
                : transactions.slice(0, 5).map((tx) => (
                    <tr
                      key={tx.id}
                      tabIndex={0}
                      onClick={() => onSelectTransaction(tx.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onSelectTransaction(tx.id);
                        }
                      }}
                      aria-label={`Inspect transaction ${tx.reference} with ${tx.counterparty} for ${formatCurrency(tx.amount)}`}
                      className="h-11 hover:bg-slate-50 dark:hover:bg-slate-800/50 focus-visible:outline-none focus-visible:bg-blue-50/60 dark:focus-visible:bg-slate-800 transition-colors cursor-pointer"
                    >
                      <td className="py-2.5 px-5 font-mono text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap">
                        {tx.reference}
                      </td>
                      <td className="py-2.5 px-4 font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
                        {tx.counterparty}
                      </td>
                      <td className="py-2.5 px-4 text-slate-600 dark:text-slate-400 whitespace-nowrap">
                        {tx.entity}
                      </td>
                      <td className="py-2.5 px-4 text-xs text-slate-600 dark:text-slate-400 whitespace-nowrap">
                        {tx.rail}
                      </td>
                      <td className="py-2.5 px-4 whitespace-nowrap">
                        <StatusBadge status={tx.status} />
                      </td>
                      <td
                        className={`py-2.5 px-5 font-mono tabular-nums text-right font-medium whitespace-nowrap ${
                          tx.type === 'credit'
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-slate-900 dark:text-slate-100'
                        }`}
                      >
                        {tx.type === 'credit' ? '+' : '-'}
                        {formatCurrency(tx.amount)}
                      </td>
                    </tr>
                  ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
