import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowLeftRight,
  ArrowUpDown,
  CheckCircle2,
  Clock,
  Download,
  LayoutDashboard,
  Menu,
  Moon,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sun,
  Users,
  X,
} from 'lucide-react';
import {
  ASSETS,
  CASH_FLOW_SERIES,
} from '../data/treasuryData';
import type {
  ApprovalItem,
  DashboardSection,
  DateRangeKey,
  LedgerTransaction,
  SweepRule,
  TeamMember,
  TransactionStatus,
  TreasuryAccount,
} from '../types';
import { formatCurrency } from '../utils/formatters';
import { CashFlowChart } from './CashFlowChart';
import { ResilientImage } from './ResilientImage';
import { TransactionDrawer } from './TransactionDrawer';
import { TransferModal } from './TransferModal';

interface DashboardLayoutProps {
  onBackToLanding: () => void;
  isDark: boolean;
  onToggleTheme: () => void;
  accounts: TreasuryAccount[];
  transactions: LedgerTransaction[];
  sweepRules: SweepRule[];
  approvals: ApprovalItem[];
  team: TeamMember[];
  onCreateTransfer: (payload: {
    accountId: string;
    counterparty: string;
    category: string;
    rail: 'Fedwire' | 'ACH' | 'SEPA' | 'SWIFT';
    amount: number;
    type: 'debit' | 'credit';
    notes: string;
  }) => void;
  onToggleReconciled: (txId: string) => void;
  onToggleSweep: (sweepId: string) => void;
  onAddSweepRule: (rule: Omit<SweepRule, 'id' | 'lastExecuted' | 'totalSweptYtd'>) => void;
  onApprovalDecision: (approvalId: string, decision: 'Approved' | 'On Hold') => void;
  onChangeMemberRole: (memberId: string, role: TeamMember['role']) => void;
  onInviteMember: (payload: { name: string; email: string; role: TeamMember['role']; entityScope: string }) => void;
  onResetDemoData: () => void;
}

const SECTION_LABELS: Record<DashboardSection, string> = {
  overview: 'Overview',
  transactions: 'Transactions',
  sweeps: 'Treasury Sweeps',
  approvals: 'Approvals',
  team: 'Team & Access',
};

export function DashboardLayout({
  onBackToLanding,
  isDark,
  onToggleTheme,
  accounts,
  transactions,
  sweepRules,
  approvals,
  team,
  onCreateTransfer,
  onToggleReconciled,
  onToggleSweep,
  onAddSweepRule,
  onApprovalDecision,
  onChangeMemberRole,
  onInviteMember,
  onResetDemoData,
}: DashboardLayoutProps) {
  const [activeSection, setActiveSection] = useState<DashboardSection>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [chartRange, setChartRange] = useState<DateRangeKey>('7D');
  const [isLoading, setIsLoading] = useState(false);

  // Modals & Drawers
  const [transferModalOpen, setTransferModalOpen] = useState(false);
  const [selectedTxId, setSelectedTxId] = useState<string | null>(null);

  // Transactions Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | TransactionStatus>('All');
  const [entityFilter, setEntityFilter] = useState<string>('All Entities');
  const [sortBy, setSortBy] = useState<'date' | 'amount'>('date');
  const [sortAsc, setSortAsc] = useState(false);

  // New Sweep Rule Form
  const [showNewSweepForm, setShowNewSweepForm] = useState(false);
  const [sweepName, setSweepName] = useState('');
  const [sweepThreshold, setSweepThreshold] = useState('2500000');
  const [sweepCadence, setSweepCadence] = useState<SweepRule['cadence']>('Daily 17:00 EST');

  // Invite Team Member Form
  const [showInviteForm, setShowInviteForm] = useState(false);
  const [inviteName, setInviteName] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<TeamMember['role']>('Approver');
  const [inviteScope, setInviteScope] = useState('North America & UK');
  const [inviteError, setInviteError] = useState<string | null>(null);

  const selectedTransaction = useMemo(
    () => transactions.find((tx) => tx.id === selectedTxId) ?? null,
    [transactions, selectedTxId]
  );

  const totalCashUsdEquivalent = useMemo(() => {
    const fxRates: Record<TreasuryAccount['currency'], number> = {
      USD: 1,
      EUR: 1.08,
      GBP: 1.27,
    };
    return accounts.reduce((sum, acc) => sum + acc.balance * fxRates[acc.currency], 0);
  }, [accounts]);

  const pendingApprovals = useMemo(
    () => approvals.filter((a) => a.state === 'Awaiting Dual Control'),
    [approvals]
  );

  const pendingApprovalsVolume = useMemo(
    () => pendingApprovals.reduce((sum, a) => sum + a.amount, 0),
    [pendingApprovals]
  );

  const reconciledPct = useMemo(() => {
    if (transactions.length === 0) return 100;
    const matched = transactions.filter((t) => t.reconciled).length;
    return (matched / transactions.length) * 100;
  }, [transactions]);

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

  const handleSimulateRefresh = () => {
    setIsLoading(true);
    window.setTimeout(() => {
      setIsLoading(false);
    }, 650);
  };

  const handleExportCsv = () => {
    const header = ['Reference', 'Date', 'Counterparty', 'Entity', 'Rail', 'Category', 'Type', 'Amount', 'Status', 'Reconciled'];
    const rows = filteredTransactions.map((tx) => [
      tx.reference,
      tx.date,
      `"${tx.counterparty.replace(/"/g, '""')}"`,
      `"${tx.entity}"`,
      tx.rail,
      `"${tx.category}"`,
      tx.type,
      tx.amount.toFixed(2),
      tx.status,
      tx.reconciled ? 'Yes' : 'No',
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `meridian-ledger-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleCreateSweepSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const threshold = Number(sweepThreshold);
    if (!sweepName.trim() || !Number.isFinite(threshold) || threshold <= 0) return;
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

  const handleInviteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!inviteName.trim()) {
      setInviteError('Enter the team member full name.');
      return;
    }
    if (!emailPattern.test(inviteEmail.trim())) {
      setInviteError('Enter a valid corporate email address.');
      return;
    }
    setInviteError(null);
    onInviteMember({
      name: inviteName.trim(),
      email: inviteEmail.trim(),
      role: inviteRole,
      entityScope: inviteScope,
    });
    setInviteName('');
    setInviteEmail('');
    setShowInviteForm(false);
  };

  const navItems: Array<{
    id: DashboardSection;
    label: string;
    icon: typeof LayoutDashboard;
    count?: number;
  }> = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'transactions', label: 'Transactions', icon: ArrowLeftRight },
    { id: 'sweeps', label: 'Treasury Sweeps', icon: SlidersHorizontal },
    { id: 'approvals', label: 'Approvals', icon: ShieldCheck, count: pendingApprovals.length },
    { id: 'team', label: 'Team & Access', icon: Users },
  ];

  const renderStatusLabel = (status: TransactionStatus) => {
    if (status === 'Settled') {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400">
          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Settled</span>
        </span>
      );
    }
    if (status === 'Pending') {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-700 dark:text-amber-400">
          <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Pending</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-red-700 dark:text-red-400">
        <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>Flagged</span>
      </span>
    );
  };

  const sidebarContent = (
    <div className="h-full flex flex-col justify-between bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800">
      <div>
        {/* Brand Lockup */}
        <div className="h-16 px-5 flex items-center justify-between border-b border-slate-200 dark:border-slate-800">
          <button
            type="button"
            onClick={onBackToLanding}
            className="font-display text-base font-bold tracking-tight text-slate-950 dark:text-white whitespace-nowrap cursor-pointer"
          >
            Meridian Ledger
          </button>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
            className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Workspace Navigation */}
        <nav aria-label="Dashboard sections" className="p-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveSection(item.id);
                  setSidebarOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3 py-2.5 min-h-[40px] rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-slate-100 dark:bg-slate-800 text-slate-950 dark:text-white'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/60 hover:text-slate-950 dark:hover:text-white'
                }`}
              >
                <span className="flex items-center gap-3 whitespace-nowrap">
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </span>
                {typeof item.count === 'number' && item.count > 0 && (
                  <span className="font-mono tabular-nums text-xs text-slate-500 dark:text-slate-400">
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Sidebar Footer Controls */}
      <div className="p-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
        <button
          type="button"
          onClick={onBackToLanding}
          className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800/60 rounded-lg transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Back to Landing Page</span>
        </button>

        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={onToggleTheme}
            className="flex items-center justify-center gap-1.5 px-2.5 py-2 text-xs font-medium text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg cursor-pointer"
          >
            {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            <span>{isDark ? 'Light' : 'Dark'}</span>
          </button>
          <button
            type="button"
            onClick={onResetDemoData}
            className="flex items-center justify-center gap-1.5 px-2.5 py-2 text-xs font-medium text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>

        {/* Executive User Profile */}
        <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center gap-3 px-2 py-1.5">
          <ResilientImage
            src={ASSETS.avatarElena}
            alt="Elena Vance avatar"
            className="w-8 h-8 rounded-full object-cover shrink-0"
          />
          <div className="min-w-0">
            <div className="text-xs font-semibold text-slate-900 dark:text-white truncate">
              Elena Vance
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
              VP Finance · Admin
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex">
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile / Tablet Slide-Over Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 w-64 max-w-[80vw] h-full">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Workspace Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar Contract: Breadcrumb on left, max 2 single-line actions on right */}
        <header className="sticky top-0 z-30 h-16 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation sidebar"
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>

            <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm truncate">
              <span className="hidden sm:inline text-slate-500 dark:text-slate-400">Meridian</span>
              <span className="hidden sm:inline text-slate-400 dark:text-slate-600" aria-hidden="true">/</span>
              <span className="hidden sm:inline text-slate-500 dark:text-slate-400">Treasury</span>
              <span className="hidden sm:inline text-slate-400 dark:text-slate-600" aria-hidden="true">/</span>
              <span className="font-display font-semibold text-slate-950 dark:text-white truncate">
                {SECTION_LABELS[activeSection]}
              </span>
            </nav>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleSimulateRefresh}
              disabled={isLoading}
              className="hidden sm:inline-flex items-center gap-2 px-3.5 py-2 min-h-[38px] text-xs font-medium text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} aria-hidden="true" />
              <span>{isLoading ? 'Syncing...' : 'Refresh Feeds'}</span>
            </button>
            <button
              type="button"
              onClick={() => setTransferModalOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 min-h-[38px] text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>New Transfer</span>
            </button>
          </div>
        </header>

        {/* Main Viewport Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-6">
          {/* OVERVIEW SECTION */}
          {activeSection === 'overview' && (
            <>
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
                    {pendingApprovals.length} {pendingApprovals.length === 1 ? 'release awaiting' : 'releases awaiting'} sign-off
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
                    onRangeChange={setChartRange}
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
              <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                <div className="px-5 sm:px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
                  <h2 className="font-display text-base font-semibold text-slate-950 dark:text-white">
                    Recent Ledger Entries
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveSection('transactions')}
                    className="text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline whitespace-nowrap cursor-pointer"
                  >
                    View all {transactions.length} transactions
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 bg-slate-50/70 dark:bg-slate-900/70">
                        <th className="py-2.5 px-5 font-medium">Reference</th>
                        <th className="py-2.5 px-4 font-medium">Counterparty</th>
                        <th className="py-2.5 px-4 font-medium">Entity</th>
                        <th className="py-2.5 px-4 font-medium">Rail</th>
                        <th className="py-2.5 px-4 font-medium">Status</th>
                        <th className="py-2.5 px-5 font-medium text-right">Amount</th>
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
                              onClick={() => setSelectedTxId(tx.id)}
                              className="h-11 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer"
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
                                {renderStatusLabel(tx.status)}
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
            </>
          )}

          {/* TRANSACTIONS SECTION */}
          {activeSection === 'transactions' && (
            <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
              <div className="p-5 sm:p-6 border-b border-slate-200 dark:border-slate-800 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h1 className="font-display text-lg font-semibold text-slate-950 dark:text-white">
                      General Ledger Transactions
                    </h1>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Click any row to inspect payment rail metadata and toggle ERP reconciliation lock.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleExportCsv}
                    className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg whitespace-nowrap self-start cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Export CSV</span>
                  </button>
                </div>

                {/* Filter Controls */}
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="relative flex-1 min-w-[220px]">
                      <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                      <input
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
                      className="px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-white"
                    >
                      {uniqueEntities.map((ent) => (
                        <option key={ent} value={ent}>
                          {ent}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Segmented Status Filter */}
                  <div className="inline-flex items-center p-1 bg-slate-100 dark:bg-slate-800 rounded-lg self-start overflow-x-auto max-w-full">
                    {(['All', 'Settled', 'Pending', 'Flagged'] as const).map((status) => (
                      <button
                        key={status}
                        type="button"
                        onClick={() => setStatusFilter(status)}
                        className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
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
                      <th className="py-2.5 px-5 font-medium">Reference</th>
                      <th className="py-2.5 px-4 font-medium">
                        <button
                          type="button"
                          onClick={() => {
                            if (sortBy === 'date') setSortAsc((p) => !p);
                            else {
                              setSortBy('date');
                              setSortAsc(false);
                            }
                          }}
                          className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                        >
                          <span>Date</span>
                          <ArrowUpDown className="w-3 h-3" />
                        </button>
                      </th>
                      <th className="py-2.5 px-4 font-medium">Counterparty</th>
                      <th className="py-2.5 px-4 font-medium">Entity</th>
                      <th className="py-2.5 px-4 font-medium">Rail</th>
                      <th className="py-2.5 px-4 font-medium">Status</th>
                      <th className="py-2.5 px-4 font-medium">ERP</th>
                      <th className="py-2.5 px-5 font-medium text-right">
                        <button
                          type="button"
                          onClick={() => {
                            if (sortBy === 'amount') setSortAsc((p) => !p);
                            else {
                              setSortBy('amount');
                              setSortAsc(false);
                            }
                          }}
                          className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white cursor-pointer ml-auto"
                        >
                          <span>Amount</span>
                          <ArrowUpDown className="w-3 h-3" />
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
                          onClick={() => setSelectedTxId(tx.id)}
                          className="h-11 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer"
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
                            {renderStatusLabel(tx.status)}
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
          )}

          {/* TREASURY SWEEPS SECTION */}
          {activeSection === 'sweeps' && (
            <section className="space-y-6">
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
                  onClick={() => setShowNewSweepForm((prev) => !prev)}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-lg self-start whitespace-nowrap cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{showNewSweepForm ? 'Close Builder' : 'Add Sweep Rule'}</span>
                </button>
              </div>

              {showNewSweepForm && (
                <form
                  onSubmit={handleCreateSweepSubmit}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 grid grid-cols-1 md:grid-cols-4 gap-4 items-end"
                >
                  <div className="md:col-span-2">
                    <label htmlFor="sweep-rule-name" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                      Rule Name
                    </label>
                    <input
                      id="sweep-rule-name"
                      type="text"
                      required
                      value={sweepName}
                      onChange={(e) => setSweepName(e.target.value)}
                      placeholder="e.g. Overnight Operating Buffer Sweep"
                      className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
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
                      className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                    />
                  </div>
                  <div className="flex gap-2">
                    <select
                      aria-label="Sweep cadence"
                      value={sweepCadence}
                      onChange={(e) => setSweepCadence(e.target.value as SweepRule['cadence'])}
                      className="flex-1 px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                    >
                      <option value="Daily 17:00 EST">Daily 17:00 EST</option>
                      <option value="Weekly Friday">Weekly Friday</option>
                      <option value="Threshold Triggered">Threshold Triggered</option>
                    </select>
                    <button
                      type="submit"
                      className="px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg whitespace-nowrap cursor-pointer"
                    >
                      Save
                    </button>
                  </div>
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
                        <h3 className="font-display text-base font-semibold text-slate-950 dark:text-white">
                          {rule.name}
                        </h3>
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
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer ${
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
          )}

          {/* APPROVALS QUEUE SECTION */}
          {activeSection === 'approvals' && (
            <section className="space-y-6">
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
                      <h3 className="font-display text-base font-semibold text-slate-950 dark:text-white">
                        {item.beneficiary}
                      </h3>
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
                            className="px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer"
                          >
                            Place on Hold
                          </button>
                          <button
                            type="button"
                            onClick={() => onApprovalDecision(item.id, 'Approved')}
                            className="px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-lg cursor-pointer"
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
          )}

          {/* TEAM & ACCESS SECTION */}
          {activeSection === 'team' && (
            <section className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h1 className="font-display text-lg font-semibold text-slate-950 dark:text-white">
                    Team Permissions &amp; Signatory Roles
                  </h1>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Manage entity-scoped permissions and hardware two-factor enforcement across finance staff.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowInviteForm((prev) => !prev)}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-lg self-start whitespace-nowrap cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{showInviteForm ? 'Cancel Invite' : 'Invite Team Member'}</span>
                </button>
              </div>

              {showInviteForm && (
                <form
                  onSubmit={handleInviteSubmit}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-4"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div>
                      <label htmlFor="invite-name" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                        Full Name
                      </label>
                      <input
                        id="invite-name"
                        type="text"
                        value={inviteName}
                        onChange={(e) => setInviteName(e.target.value)}
                        placeholder="Clara Hendriks"
                        className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                      />
                    </div>
                    <div>
                      <label htmlFor="invite-email" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                        Corporate Email
                      </label>
                      <input
                        id="invite-email"
                        type="email"
                        value={inviteEmail}
                        onChange={(e) => setInviteEmail(e.target.value)}
                        placeholder="clara@meridianledger.io"
                        className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                      />
                    </div>
                    <div>
                      <label htmlFor="invite-role" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                        Role
                      </label>
                      <select
                        id="invite-role"
                        value={inviteRole}
                        onChange={(e) => setInviteRole(e.target.value as TeamMember['role'])}
                        className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                      >
                        <option value="Treasury Admin">Treasury Admin</option>
                        <option value="Controller">Controller</option>
                        <option value="Approver">Approver</option>
                        <option value="Analyst">Analyst</option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor="invite-scope" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                        Entity Scope
                      </label>
                      <select
                        id="invite-scope"
                        value={inviteScope}
                        onChange={(e) => setInviteScope(e.target.value)}
                        className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                      >
                        <option value="All 4 Global Entities">All 4 Global Entities</option>
                        <option value="North America & UK">North America &amp; UK</option>
                        <option value="Meridian Europe GmbH">Meridian Europe GmbH</option>
                      </select>
                    </div>
                  </div>
                  {inviteError && (
                    <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400">
                      {inviteError}
                    </p>
                  )}
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      className="px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
                    >
                      Send Provisioning Invite
                    </button>
                  </div>
                </form>
              )}

              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 bg-slate-50/70 dark:bg-slate-900/70">
                        <th className="py-2.5 px-5 font-medium">Member</th>
                        <th className="py-2.5 px-4 font-medium">Entity Scope</th>
                        <th className="py-2.5 px-4 font-medium">2FA Hardware Key</th>
                        <th className="py-2.5 px-4 font-medium">Last Activity</th>
                        <th className="py-2.5 px-5 font-medium text-right">Permission Role</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-sm">
                      {team.map((member) => (
                        <tr key={member.id} className="h-14">
                          <td className="py-2.5 px-5 whitespace-nowrap">
                            <div className="flex items-center gap-3">
                              <ResilientImage
                                src={member.avatarUrl}
                                alt={`${member.name} portrait`}
                                className="w-8 h-8 rounded-full object-cover shrink-0"
                              />
                              <div>
                                <div className="font-medium text-slate-900 dark:text-slate-100">
                                  {member.name}
                                </div>
                                <div className="text-xs text-slate-500 dark:text-slate-400">
                                  {member.email}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="py-2.5 px-4 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                            {member.entityScope}
                          </td>
                          <td className="py-2.5 px-4 text-xs text-emerald-700 dark:text-emerald-400 whitespace-nowrap">
                            {member.twoFactor ? 'Enforced' : 'Pending setup'}
                          </td>
                          <td className="py-2.5 px-4 text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                            {member.lastActive}
                          </td>
                          <td className="py-2.5 px-5 text-right whitespace-nowrap">
                            <select
                              aria-label={`Change role for ${member.name}`}
                              value={member.role}
                              onChange={(e) =>
                                onChangeMemberRole(member.id, e.target.value as TeamMember['role'])
                              }
                              className="px-2.5 py-1.5 text-xs font-medium bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-md text-slate-900 dark:text-white"
                            >
                              <option value="Treasury Admin">Treasury Admin</option>
                              <option value="Controller">Controller</option>
                              <option value="Approver">Approver</option>
                              <option value="Analyst">Analyst</option>
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          )}
        </main>
      </div>

      {/* Transfer Modal */}
      <TransferModal
        isOpen={transferModalOpen}
        accounts={accounts}
        onClose={() => setTransferModalOpen(false)}
        onCreateTransfer={onCreateTransfer}
      />

      {/* Transaction Detail Drawer */}
      <TransactionDrawer
        transaction={selectedTransaction}
        onClose={() => setSelectedTxId(null)}
        onToggleReconciled={onToggleReconciled}
      />
    </div>
  );
}
