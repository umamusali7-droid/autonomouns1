import { useEffect, useState } from 'react';
import { LandingPage } from './components/LandingPage';
import { DashboardLayout } from './components/DashboardLayout';
import {
  ASSETS,
  INITIAL_ACCOUNTS,
  INITIAL_APPROVALS,
  INITIAL_SWEEP_RULES,
  INITIAL_TEAM,
  INITIAL_TRANSACTIONS,
} from './data/treasuryData';
import type {
  AppView,
  ApprovalItem,
  LedgerTransaction,
  SweepRule,
  TeamMember,
  TreasuryAccount,
} from './types';

const STORAGE_KEYS = {
  view: 'meridian_view_v1',
  theme: 'meridian_theme_v1',
  accounts: 'meridian_accounts_v1',
  transactions: 'meridian_transactions_v1',
  sweeps: 'meridian_sweeps_v1',
  approvals: 'meridian_approvals_v1',
  team: 'meridian_team_v1',
} as const;

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [view, setView] = useState<AppView>(() =>
    readStorage<AppView>(STORAGE_KEYS.view, 'landing')
  );
  const [isDark, setIsDark] = useState<boolean>(() =>
    readStorage<boolean>(STORAGE_KEYS.theme, false)
  );
  const [accounts, setAccounts] = useState<TreasuryAccount[]>(() =>
    readStorage<TreasuryAccount[]>(STORAGE_KEYS.accounts, INITIAL_ACCOUNTS)
  );
  const [transactions, setTransactions] = useState<LedgerTransaction[]>(() =>
    readStorage<LedgerTransaction[]>(STORAGE_KEYS.transactions, INITIAL_TRANSACTIONS)
  );
  const [sweepRules, setSweepRules] = useState<SweepRule[]>(() =>
    readStorage<SweepRule[]>(STORAGE_KEYS.sweeps, INITIAL_SWEEP_RULES)
  );
  const [approvals, setApprovals] = useState<ApprovalItem[]>(() =>
    readStorage<ApprovalItem[]>(STORAGE_KEYS.approvals, INITIAL_APPROVALS)
  );
  const [team, setTeam] = useState<TeamMember[]>(() =>
    readStorage<TeamMember[]>(STORAGE_KEYS.team, INITIAL_TEAM)
  );

  // Sync dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem(STORAGE_KEYS.theme, JSON.stringify(isDark));
  }, [isDark]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.view, JSON.stringify(view));
  }, [view]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.accounts, JSON.stringify(accounts));
  }, [accounts]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.transactions, JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.sweeps, JSON.stringify(sweepRules));
  }, [sweepRules]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.approvals, JSON.stringify(approvals));
  }, [approvals]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.team, JSON.stringify(team));
  }, [team]);

  const handleOpenDashboard = () => {
    setView('dashboard');
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const handleBackToLanding = () => {
    setView('landing');
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const handleCreateTransfer = (payload: {
    accountId: string;
    counterparty: string;
    category: string;
    rail: 'Fedwire' | 'ACH' | 'SEPA' | 'SWIFT';
    amount: number;
    type: 'debit' | 'credit';
    notes: string;
  }) => {
    const targetAcc = accounts.find((a) => a.id === payload.accountId) ?? accounts[0];
    const requiresApproval = payload.type === 'debit' && payload.amount > 50000;
    const refNumber = `ML-2026-${Math.floor(8850 + Math.random() * 900)}`;

    const newTx: LedgerTransaction = {
      id: `tx-${Date.now()}`,
      reference: refNumber,
      date: new Date().toISOString().slice(0, 10),
      counterparty: payload.counterparty,
      category: payload.category,
      entity: targetAcc.entity,
      accountMask: targetAcc.mask,
      rail: payload.rail,
      amount: payload.amount,
      type: payload.type,
      status: requiresApproval ? 'Pending' : 'Settled',
      reconciled: !requiresApproval,
      notes: payload.notes || (requiresApproval ? 'Queued for secondary controller sign-off.' : 'Settled via direct rail.'),
    };

    setTransactions((prev) => [newTx, ...prev]);

    if (requiresApproval) {
      const approvalRail = payload.rail === 'SEPA' ? 'SWIFT' : payload.rail;
      const newApproval: ApprovalItem = {
        id: `apr-${Date.now()}`,
        reference: refNumber,
        beneficiary: payload.counterparty,
        entity: targetAcc.entity,
        rail: approvalRail,
        amount: payload.amount,
        requestedBy: 'Elena Vance',
        submittedAt: 'Just now',
        purpose: payload.notes || payload.category,
        state: 'Awaiting Dual Control',
      };
      setApprovals((prev) => [newApproval, ...prev]);
    } else {
      setAccounts((prev) =>
        prev.map((acc) =>
          acc.id === targetAcc.id
            ? {
                ...acc,
                balance:
                  payload.type === 'credit'
                    ? acc.balance + payload.amount
                    : Math.max(0, acc.balance - payload.amount),
              }
            : acc
        )
      );
    }
  };

  const handleToggleReconciled = (txId: string) => {
    setTransactions((prev) =>
      prev.map((tx) =>
        tx.id === txId
          ? {
              ...tx,
              reconciled: !tx.reconciled,
              status: !tx.reconciled && tx.status === 'Flagged' ? 'Settled' : tx.status,
            }
          : tx
      )
    );
  };

  const handleToggleSweep = (sweepId: string) => {
    setSweepRules((prev) =>
      prev.map((rule) => (rule.id === sweepId ? { ...rule, enabled: !rule.enabled } : rule))
    );
  };

  const handleAddSweepRule = (
    rule: Omit<SweepRule, 'id' | 'lastExecuted' | 'totalSweptYtd'>
  ) => {
    const next: SweepRule = {
      ...rule,
      id: `swp-${Date.now()}`,
      lastExecuted: 'Scheduled',
      totalSweptYtd: 0,
    };
    setSweepRules((prev) => [next, ...prev]);
  };

  const handleApprovalDecision = (approvalId: string, decision: 'Approved' | 'On Hold') => {
    const target = approvals.find((a) => a.id === approvalId);
    setApprovals((prev) =>
      prev.map((a) => (a.id === approvalId ? { ...a, state: decision } : a))
    );

    if (target && decision === 'Approved') {
      setTransactions((prev) =>
        prev.map((tx) =>
          tx.reference === target.reference || tx.counterparty.includes(target.beneficiary.split(' ')[0])
            ? { ...tx, status: 'Settled', reconciled: true }
            : tx
        )
      );
      setAccounts((prev) =>
        prev.map((acc, idx) =>
          idx === 0 ? { ...acc, balance: Math.max(0, acc.balance - target.amount) } : acc
        )
      );
    }
  };

  const handleChangeMemberRole = (memberId: string, role: TeamMember['role']) => {
    setTeam((prev) =>
      prev.map((m) => (m.id === memberId ? { ...m, role } : m))
    );
  };

  const handleInviteMember = (payload: {
    name: string;
    email: string;
    role: TeamMember['role'];
    entityScope: string;
  }) => {
    const nextMember: TeamMember = {
      id: `tm-${Date.now()}`,
      name: payload.name,
      email: payload.email,
      role: payload.role,
      entityScope: payload.entityScope,
      avatarUrl: ASSETS.avatarMarcus,
      lastActive: 'Invite sent',
      twoFactor: false,
    };
    setTeam((prev) => [...prev, nextMember]);
  };

  const handleResetDemoData = () => {
    setAccounts(INITIAL_ACCOUNTS);
    setTransactions(INITIAL_TRANSACTIONS);
    setSweepRules(INITIAL_SWEEP_RULES);
    setApprovals(INITIAL_APPROVALS);
    setTeam(INITIAL_TEAM);
  };

  if (view === 'dashboard') {
    return (
      <DashboardLayout
        onBackToLanding={handleBackToLanding}
        isDark={isDark}
        onToggleTheme={() => setIsDark((prev) => !prev)}
        accounts={accounts}
        transactions={transactions}
        sweepRules={sweepRules}
        approvals={approvals}
        team={team}
        onCreateTransfer={handleCreateTransfer}
        onToggleReconciled={handleToggleReconciled}
        onToggleSweep={handleToggleSweep}
        onAddSweepRule={handleAddSweepRule}
        onApprovalDecision={handleApprovalDecision}
        onChangeMemberRole={handleChangeMemberRole}
        onInviteMember={handleInviteMember}
        onResetDemoData={handleResetDemoData}
      />
    );
  }

  return (
    <LandingPage
      onOpenDashboard={handleOpenDashboard}
      isDark={isDark}
      onToggleTheme={() => setIsDark((prev) => !prev)}
    />
  );
}
