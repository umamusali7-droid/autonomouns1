import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import type { TreasuryAccount } from '../types';
import { formatCurrency } from '../utils/formatters';

interface TransferModalProps {
  isOpen: boolean;
  accounts: TreasuryAccount[];
  onClose: () => void;
  onCreateTransfer: (payload: {
    accountId: string;
    counterparty: string;
    category: string;
    rail: 'Fedwire' | 'ACH' | 'SEPA' | 'SWIFT';
    amount: number;
    type: 'debit' | 'credit';
    notes: string;
  }) => void;
}

export function TransferModal({
  isOpen,
  accounts,
  onClose,
  onCreateTransfer,
}: TransferModalProps) {
  const [accountId, setAccountId] = useState(accounts[0]?.id ?? 'acc-1');
  const [counterparty, setCounterparty] = useState('');
  const [category, setCategory] = useState('Vendor Settlement');
  const [rail, setRail] = useState<'Fedwire' | 'ACH' | 'SEPA' | 'SWIFT'>('Fedwire');
  const [type, setType] = useState<'debit' | 'credit'>('debit');
  const [amountInput, setAmountInput] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const parsedAmount = Number(amountInput);
  const requiresDualControl = type === 'debit' && parsedAmount > 50000;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!counterparty.trim()) {
      setError('Enter a counterparty or beneficiary name.');
      return;
    }
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0 || parsedAmount > 1000000000) {
      setError('Enter a valid amount between $0.01 and $1,000,000,000.');
      return;
    }
    setError(null);
    onCreateTransfer({
      accountId,
      counterparty: counterparty.trim(),
      category,
      rail,
      amount: parsedAmount,
      type,
      notes: notes.trim(),
    });
    setCounterparty('');
    setAmountInput('');
    setNotes('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="transfer-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800">
          <h2 id="transfer-modal-title" className="font-display text-lg font-semibold text-slate-950 dark:text-white">
            Record Treasury Transfer
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-2 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="p-6 space-y-4">
          <div role="group" aria-label="Transfer direction" className="grid grid-cols-2 gap-3">
            <button
              type="button"
              aria-pressed={type === 'debit'}
              onClick={() => setType('debit')}
              className={`py-2 px-3 text-xs font-medium rounded-lg border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 ${
                type === 'debit'
                  ? 'bg-slate-900 text-white border-slate-900 dark:bg-white dark:text-slate-950 dark:border-white'
                  : 'bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800'
              }`}
            >
              Outgoing Payment (Debit)
            </button>
            <button
              type="button"
              aria-pressed={type === 'credit'}
              onClick={() => setType('credit')}
              className={`py-2 px-3 text-xs font-medium rounded-lg border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 ${
                type === 'credit'
                  ? 'bg-slate-900 text-white border-slate-900 dark:bg-white dark:text-slate-950 dark:border-white'
                  : 'bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800'
              }`}
            >
              Incoming Receipt (Credit)
            </button>
          </div>

          <div>
            <label htmlFor="transfer-account" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Source / Settlement Account
            </label>
            <select
              id="transfer-account"
              value={accountId}
              onChange={(e) => setAccountId(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-700"
            >
              {accounts.map((acc) => (
                <option key={acc.id} value={acc.id}>
                  {acc.institution} — {acc.accountName} ({acc.mask}) · {formatCurrency(acc.balance, acc.currency)}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="transfer-counterparty" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Counterparty
              </label>
              <input
                id="transfer-counterparty"
                type="text"
                maxLength={120}
                value={counterparty}
                onChange={(e) => setCounterparty(e.target.value)}
                aria-invalid={Boolean(error && !counterparty.trim())}
                aria-describedby={error ? 'transfer-form-error' : undefined}
                placeholder="e.g. Pacific Logistics Ltd."
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-700"
              />
            </div>

            <div>
              <label htmlFor="transfer-amount" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Amount
              </label>
              <input
                id="transfer-amount"
                type="number"
                step="0.01"
                min="0.01"
                max="1000000000"
                value={amountInput}
                onChange={(e) => setAmountInput(e.target.value)}
                aria-invalid={Boolean(error && (!Number.isFinite(parsedAmount) || parsedAmount <= 0))}
                aria-describedby={error ? 'transfer-form-error' : undefined}
                placeholder="25000.00"
                className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-700"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="transfer-rail" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Settlement Rail
              </label>
              <select
                id="transfer-rail"
                value={rail}
                onChange={(e) => setRail(e.target.value as 'Fedwire' | 'ACH' | 'SEPA' | 'SWIFT')}
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-700"
              >
                <option value="Fedwire">Fedwire (Same-day USD)</option>
                <option value="ACH">ACH Clearing</option>
                <option value="SEPA">SEPA Credit Transfer</option>
                <option value="SWIFT">SWIFT International</option>
              </select>
            </div>

            <div>
              <label htmlFor="transfer-category" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Ledger Category
              </label>
              <select
                id="transfer-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-700"
              >
                <option value="Vendor Settlement">Vendor Settlement</option>
                <option value="Enterprise Receivable">Enterprise Receivable</option>
                <option value="Payroll & Benefits">Payroll &amp; Benefits</option>
                <option value="Intercompany Sweep">Intercompany Sweep</option>
                <option value="Capital Equipment">Capital Equipment</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="transfer-notes" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Audit Memo (Optional)
            </label>
            <input
              id="transfer-notes"
              type="text"
              maxLength={240}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Invoice or purchase order reference"
              className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-700"
            />
          </div>

          {requiresDualControl && (
            <p className="text-xs text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 rounded-lg px-3 py-2">
              Dual-control policy applies above $50,000.00. This payment will enter the Pending status and Approvals queue.
            </p>
          )}

          {error && (
            <p id="transfer-form-error" role="alert" className="text-xs font-medium text-red-600 dark:text-red-400">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-lg cursor-pointer"
            >
              {requiresDualControl ? 'Queue for Approval' : 'Record Transfer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
