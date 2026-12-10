import { useMemo, useState } from 'react';
import { ArrowUpDown, Download, Search } from 'lucide-react';
import type { LedgerTransaction, TransactionStatus } from '../../types';
import { formatCurrency } from '../../utils/formatters';
import { sanitizeCsvCell } from '../../utils/security';
import { StatusBadge } from './StatusBadge';

interface TransactionsSectionProps {
  transactions: LedgerTransaction[];
  isLoading: boolean;
  onSelectTransaction: (id: string) => void;
}

export function TransactionsSection({
  transactions,
  isLoading,
  onSelectTransaction,
}: TransactionsSectionProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | TransactionStatus>('All');
  const [entityFilter, setEntityFilter] = useState<string>('All Entities');
  const [sortBy, setSortBy] = useState<'date' | 'amount'>('date');
  const [sortAsc, setSortAsc] = useState(false);

  const uniqueEntities = useMemo(() => {
    const set = new Set(transactions.map((t) => t.entity));
    return ['All Entities', ...Array.from(set)];
  }, [transactions]);

  const filteredTransactions = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const list = transactions.filter((tx) => {
      if (statusFilter !== 'All' && tx.status !== statusFilter) return false;
      if (entityFilter !== 'All Entities' && tx.entity !== entityFilter) return false;
      if (query) {
        const hay = `${tx.reference} ${tx.counterparty} ${tx.category} ${tx.entity} ${tx.rail}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      const cmp =
        sortBy === 'amount'
          ? a.amount - b.amount
          : a.date.localeCompare(b.date);
      return sortAsc ? cmp : -cmp;
    });
  }, [transactions, searchQuery, statusFilter, entityFilter, sortBy, sortAsc]);

  const handleExportCsv = () => {
    const header = [
      'Reference',
      'Date',
      'Counterparty',
      'Entity',
      'Rail',
      'Category',
      'Type',
      'Amount',
      'Status',
      'Reconciled',
    ];
    const rows = filteredTransactions.map((tx) =>
      [
        tx.reference,
        tx.date,
        tx.counterparty,
        tx.entity,
        tx.rail,
        tx.category,
        tx.type,
        tx.amount.toFixed(2),
        tx.status,
        tx.reconciled ? 'Yes' : 'No',
      ].map(sanitizeCsvCell)
    );
    const csv = [header.map(sanitizeCsvCell).join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `meridian-ledger-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section aria-label="General ledger transactions" className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
      <div className="p-5 sm:p-6 border-b border-slate-200 dark:border-slate-800 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-lg font-semibold text-slate-950 dark:text-white">
              General Ledger Transactions
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Select any row with mouse or Enter key to inspect payment rail metadata and toggle ERP reconciliation.
            </p>
          </div>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-2 px-3.5 py-2 min-h-[40px] text-xs font-medium text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg whitespace-nowrap self-start cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Export CSV</span>
          </button>
        </div>

        {/* Filter Controls */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[220px]">
              <label htmlFor="ledger-search" className="sr-only">
                Search ledger transactions
              </label>
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
              <input
                id="ledger-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search counterparty, reference, or rail..."
                className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-700"
              />
            </div>

            <select
              aria-label="Filter by legal entity"
              value={entityFilter}
              onChange={(e) => setEntityFilter(e.target.value)}
              className="px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-700"
            >
              {uniqueEntities.map((ent) => (
                <option key={ent} value={ent}>
                  {ent}
                </option>
              ))}
            </select>
          </div>

          {/* Segmented Status Filter */}
          <div role="group" aria-label="Filter by settlement status" className="inline-flex items-center p-1 bg-slate-100 dark:bg-slate-800 rounded-lg self-start overflow-x-auto max-w-full">
            {(['All', 'Settled', 'Pending', 'Flagged'] as const).map((status) => (
              <button
                key={status}
                type="button"
                aria-pressed={statusFilter === status}
                onClick={() => setStatusFilter(status)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 ${
                  statusFilter === status
                    ? 'bg-white dark:bg-slate-950 text-slate-950 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 bg-slate-50/70 dark:bg-slate-900/70">
              <th scope="col" className="py-2.5 px-5 font-medium">Reference</th>
              <th
                scope="col"
                aria-sort={sortBy === 'date' ? (sortAsc ? 'ascending' : 'descending') : 'none'}
                className="py-2.5 px-4 font-medium"
              >
                <button
                  type="button"
                  onClick={() => {
                    if (sortBy === 'date') setSortAsc((p) => !p);
                    else {
                      setSortBy('date');
                      setSortAsc(false);
                    }
                  }}
                  className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 rounded"
                >
                  <span>Date</span>
                  <ArrowUpDown className="w-3 h-3" aria-hidden="true" />
                </button>
              </th>
              <th scope="col" className="py-2.5 px-4 font-medium">Counterparty</th>
              <th scope="col" className="py-2.5 px-4 font-medium">Entity</th>
              <th scope="col" className="py-2.5 px-4 font-medium">Rail</th>
              <th scope="col" className="py-2.5 px-4 font-medium">Status</th>
              <th scope="col" className="py-2.5 px-4 font-medium">ERP</th>
              <th
                scope="col"
                aria-sort={sortBy === 'amount' ? (sortAsc ? 'ascending' : 'descending') : 'none'}
                className="py-2.5 px-5 font-medium text-right"
              >
                <button
                  type="button"
                  onClick={() => {
                    if (sortBy === 'amount') setSortAsc((p) => !p);
                    else {
                      setSortBy('amount');
                      setSortAsc(false);
                    }
                  }}
                  className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white cursor-pointer ml-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 rounded"
                >
                  <span>Amount</span>
                  <ArrowUpDown className="w-3 h-3" aria-hidden="true" />
                </button>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-sm">
            {isLoading ? (
              Array.from({ length: 6 }).map((_, idx) => (
                <tr key={idx} className="h-11">
                  <td colSpan={8} className="px-5 py-2.5">
                    <div className="h-5 bg-slate-100 dark:bg-slate-800 rounded animate-pulse" />
                  </td>
                </tr>
              ))
            ) : filteredTransactions.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-14 px-6 text-center">
                  <p className="text-sm font-medium text-slate-900 dark:text-white">
                    No ledger entries match your current filter
                  </p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    Clear your search query or reset status filters to restore all transactions.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setStatusFilter('All');
                      setEntityFilter('All Entities');
                    }}
                    className="mt-4 px-4 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
                  >
                    Clear Filters
                  </button>
                </td>
              </tr>
            ) : (
              filteredTransactions.map((tx) => (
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
                  <td className="py-2.5 px-4 font-mono tabular-nums text-xs text-slate-600 dark:text-slate-400 whitespace-nowrap">
                    {tx.date}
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
                  <td className="py-2.5 px-4 text-xs text-slate-600 dark:text-slate-400 whitespace-nowrap">
                    {tx.reconciled ? 'Matched' : 'Open'}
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
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
