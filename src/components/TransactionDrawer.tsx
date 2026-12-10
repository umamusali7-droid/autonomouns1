import { useEffect } from 'react';
import { X } from 'lucide-react';
import type { LedgerTransaction } from '../types';
import { formatCurrency } from '../utils/formatters';
import { StatusBadge } from './dashboard/StatusBadge';

interface TransactionDrawerProps {
  transaction: LedgerTransaction | null;
  onClose: () => void;
  onToggleReconciled: (id: string) => void;
}

export function TransactionDrawer({
  transaction,
  onClose,
  onToggleReconciled,
}: TransactionDrawerProps) {
  useEffect(() => {
    if (!transaction) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [transaction, onClose]);

  if (!transaction) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-tx-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 h-full flex flex-col justify-between overflow-y-auto">
        <div>
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800">
            <div>
              <div className="font-mono text-xs text-slate-500 dark:text-slate-400">
                {transaction.reference}
              </div>
              <h2 id="drawer-tx-title" className="font-display text-lg font-semibold text-slate-950 dark:text-white">
                {transaction.counterparty}
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close transaction details"
              className="p-2 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="p-6 space-y-6">
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mb-1">
                {transaction.type === 'credit' ? 'Incoming Settlement' : 'Outgoing Disbursement'}
              </div>
              <div
                className={`font-mono tabular-nums text-3xl font-semibold ${
                  transaction.type === 'credit'
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : 'text-slate-950 dark:text-white'
                }`}
              >
                {transaction.type === 'credit' ? '+' : '-'}
                {formatCurrency(transaction.amount)}
              </div>
            </div>

            <dl className="divide-y divide-slate-200 dark:divide-slate-800 border-t border-b border-slate-200 dark:border-slate-800 text-sm">
              <div className="py-3 flex justify-between gap-4">
                <dt className="text-slate-500 dark:text-slate-400">Status</dt>
                <dd>
                  <StatusBadge status={transaction.status} />
                </dd>
              </div>
              <div className="py-3 flex justify-between gap-4">
                <dt className="text-slate-500 dark:text-slate-400">Settlement Date</dt>
                <dd className="font-mono tabular-nums text-slate-900 dark:text-slate-100">{transaction.date}</dd>
              </div>
              <div className="py-3 flex justify-between gap-4">
                <dt className="text-slate-500 dark:text-slate-400">Legal Entity</dt>
                <dd className="text-slate-900 dark:text-slate-100">{transaction.entity}</dd>
              </div>
              <div className="py-3 flex justify-between gap-4">
                <dt className="text-slate-500 dark:text-slate-400">Account</dt>
                <dd className="font-mono text-slate-900 dark:text-slate-100">{transaction.accountMask}</dd>
              </div>
              <div className="py-3 flex justify-between gap-4">
                <dt className="text-slate-500 dark:text-slate-400">Payment Rail</dt>
                <dd className="text-slate-900 dark:text-slate-100">{transaction.rail}</dd>
              </div>
              <div className="py-3 flex justify-between gap-4">
                <dt className="text-slate-500 dark:text-slate-400">Category</dt>
                <dd className="text-slate-900 dark:text-slate-100">{transaction.category}</dd>
              </div>
              <div className="py-3 flex justify-between gap-4">
                <dt className="text-slate-500 dark:text-slate-400">ERP Reconciliation</dt>
                <dd className="font-medium text-slate-900 dark:text-slate-100">
                  {transaction.reconciled ? 'Matched & Locked' : 'Unmatched'}
                </dd>
              </div>
            </dl>

            <div>
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">
                Audit Trail Memo
              </div>
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {transaction.notes || 'No audit memo attached to this ledger entry.'}
              </p>
            </div>
          </div>
        </div>

        <div className="p-6 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onToggleReconciled(transaction.id)}
            className="flex-1 py-2.5 px-4 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-lg transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
          >
            {transaction.reconciled ? 'Mark as Unreconciled' : 'Mark as Reconciled'}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="py-2.5 px-4 text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
