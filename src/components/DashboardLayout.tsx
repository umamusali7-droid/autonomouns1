import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowLeftRight,
  LayoutDashboard,
  Menu,
  Moon,
  Plus,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  SlidersHorizontal,
  Sun,
  Users,
  X,
} from 'lucide-react';
import { ASSETS } from '../data/treasuryData';
import type {
  ApprovalItem,
  DashboardSection,
  DateRangeKey,
  LedgerTransaction,
  SweepRule,
  TeamMember,
  TreasuryAccount,
} from '../types';
import type { TransferPayload } from '../hooks/useTreasuryState';
import { ApprovalsSection } from './dashboard/ApprovalsSection';
import { OverviewSection } from './dashboard/OverviewSection';
import { SweepsSection } from './dashboard/SweepsSection';
import { TeamSection } from './dashboard/TeamSection';
import { TransactionsSection } from './dashboard/TransactionsSection';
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
  onCreateTransfer: (payload: TransferPayload) => void;
  onToggleReconciled: (txId: string) => void;
  onToggleSweep: (sweepId: string) => void;
  onAddSweepRule: (rule: Omit<SweepRule, 'id' | 'lastExecuted' | 'totalSweptYtd'>) => void;
  onApprovalDecision: (approvalId: string, decision: 'Approved' | 'On Hold') => void;
  onChangeMemberRole: (memberId: string, role: TeamMember['role']) => void;
  onInviteMember: (payload: {
    name: string;
    email: string;
    role: TeamMember['role'];
    entityScope: string;
  }) => void;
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

  const [transferModalOpen, setTransferModalOpen] = useState(false);
  const [selectedTxId, setSelectedTxId] = useState<string | null>(null);

  useEffect(() => {
    if (!sidebarOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSidebarOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [sidebarOpen]);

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

  const handleSimulateRefresh = () => {
    setIsLoading(true);
    window.setTimeout(() => {
      setIsLoading(false);
    }, 650);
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

  const renderSidebar = () => (
    <div className="h-full flex flex-col justify-between bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800">
      <div>
        <div className="h-16 px-5 flex items-center justify-between border-b border-slate-200 dark:border-slate-800">
          <button
            type="button"
            onClick={onBackToLanding}
            className="font-display text-base font-bold tracking-tight text-slate-950 dark:text-white whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 rounded"
          >
            Meridian Ledger
          </button>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
            className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <nav aria-label="Dashboard sections" className="p-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={active ? 'page' : undefined}
                onClick={() => {
                  setActiveSection(item.id);
                  setSidebarOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3 py-2.5 min-h-[40px] rounded-lg text-sm font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 ${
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
                  <span
                    aria-label={`${item.count} pending`}
                    className="font-mono tabular-nums text-xs text-slate-500 dark:text-slate-400"
                  >
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="p-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
        <button
          type="button"
          onClick={onBackToLanding}
          className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800/60 rounded-lg transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Back to Landing Page</span>
        </button>

        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="flex items-center justify-center gap-1.5 px-2.5 py-2 text-xs font-medium text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
          >
            {isDark ? <Sun className="w-3.5 h-3.5" aria-hidden="true" /> : <Moon className="w-3.5 h-3.5" aria-hidden="true" />}
            <span>{isDark ? 'Light' : 'Dark'}</span>
          </button>
          <button
            type="button"
            onClick={onResetDemoData}
            aria-label="Reset workspace data to defaults"
            className="flex items-center justify-center gap-1.5 px-2.5 py-2 text-xs font-medium text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Reset</span>
          </button>
        </div>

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
      <a
        href="#dashboard-main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:bg-blue-700 focus:text-white focus:rounded-lg focus:text-sm focus:font-medium"
      >
        Skip to main content
      </a>

      {/* Desktop Fixed Sidebar */}
      <aside aria-label="Workspace sidebar" className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {renderSidebar()}
      </aside>

      {/* Mobile / Tablet Slide-Over Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex" role="dialog" aria-modal="true" aria-label="Mobile navigation">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 w-64 max-w-[80vw] h-full">
            {renderSidebar()}
          </aside>
        </div>
      )}

      {/* Main Workspace Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-16 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation sidebar"
              aria-expanded={sidebarOpen}
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer shrink-0"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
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
              className="hidden sm:inline-flex items-center gap-2 px-3.5 py-2 min-h-[38px] text-xs font-medium text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} aria-hidden="true" />
              <span>{isLoading ? 'Syncing...' : 'Refresh Feeds'}</span>
            </button>
            <button
              type="button"
              onClick={() => setTransferModalOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 min-h-[38px] text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>New Transfer</span>
            </button>
          </div>
        </header>

        <main id="dashboard-main" className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-6">
          {activeSection === 'overview' && (
            <OverviewSection
              totalCashUsdEquivalent={totalCashUsdEquivalent}
              pendingApprovalsVolume={pendingApprovalsVolume}
              pendingApprovalsCount={pendingApprovals.length}
              reconciledPct={reconciledPct}
              transactions={transactions}
              accounts={accounts}
              chartRange={chartRange}
              onChartRangeChange={setChartRange}
              isLoading={isLoading}
              onSelectTransaction={setSelectedTxId}
              onViewAllTransactions={() => setActiveSection('transactions')}
            />
          )}

          {activeSection === 'transactions' && (
            <TransactionsSection
              transactions={transactions}
              isLoading={isLoading}
              onSelectTransaction={setSelectedTxId}
            />
          )}

          {activeSection === 'sweeps' && (
            <SweepsSection
              sweepRules={sweepRules}
              onToggleSweep={onToggleSweep}
              onAddSweepRule={onAddSweepRule}
            />
          )}

          {activeSection === 'approvals' && (
            <ApprovalsSection
              approvals={approvals}
              onApprovalDecision={onApprovalDecision}
            />
          )}

          {activeSection === 'team' && (
            <TeamSection
              team={team}
              onChangeMemberRole={onChangeMemberRole}
              onInviteMember={onInviteMember}
            />
          )}
        </main>
      </div>

      <TransferModal
        isOpen={transferModalOpen}
        accounts={accounts}
        onClose={() => setTransferModalOpen(false)}
        onCreateTransfer={onCreateTransfer}
      />

      <TransactionDrawer
        transaction={selectedTransaction}
        onClose={() => setSelectedTxId(null)}
        onToggleReconciled={onToggleReconciled}
      />
    </div>
  );
}
