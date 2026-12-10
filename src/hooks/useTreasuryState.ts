import { useEffect, useState } from 'react';
import {
  ASSETS,
  INITIAL_ACCOUNTS,
  INITIAL_APPROVALS,
  INITIAL_SWEEP_RULES,
  INITIAL_TEAM,
  INITIAL_TRANSACTIONS,
} from '../data/treasuryData';
import type {
  AppView,
  ApprovalItem,
  LedgerTransaction,
  SweepRule,
  TeamMember,
  TreasuryAccount,
} from '../types';
import {
  isAccountsArray,
  isApprovalsArray,
  isAppView,
  isBoolean,
  isSweepRulesArray,
  isTeamArray,
  isTransactionsArray,
  safeReadStorage,
  sanitizePlainText,
} from '../utils/security';

const STORAGE_KEYS = {
  view: 'meridian_view_v1',
  theme: 'meridian_theme_v1',
  accounts: 'meridian_accounts_v1',
  transactions: 'meridian_transactions_v1',
  sweeps: 'meridian_sweeps_v1',
  approvals: 'meridian_approvals_v1',
  team: 'meridian_team_v1',
} as const;

export interface TransferPayload {
  accountId: string;
  counterparty: string;
  category: string;
  rail: 'Fedwire' | 'ACH' | 'SEPA' | 'SWIFT';
  amount: number;
  type: 'debit' | 'credit';
  notes: string;
}

export function useTreasuryState() {
  const [view, setView] = useState<AppView>(() =>
    safeReadStorage<AppView>(STORAGE_KEYS.view, 'landing', isAppView)
  );
  const [isDark, setIsDark] = useState<boolean>(() =>
    safeReadStorage<boolean>(STORAGE_KEYS.theme, false, isBoolean)
  );
  const [accounts, setAccounts] = useState<TreasuryAccount[]>(() =>
    safeReadStorage<TreasuryAccount[]>(STORAGE_KEYS.accounts, INITIAL_ACCOUNTS, isAccountsArray)
  );
  const [transactions, setTransactions] = useState<LedgerTransaction[]>(() =>
    safeReadStorage<LedgerTransaction[]>(
      STORAGE_KEYS.transactions,
      INITIAL_TRANSACTIONS,
      isTransactionsArray
    )
  );
  const [sweepRules, setSweepRules] = useState<SweepRule[]>(() =>
    safeReadStorage<SweepRule[]>(STORAGE_KEYS.sweeps, INITIAL_SWEEP_RULES, isSweepRulesArray)
  );
  const [approvals, setApprovals] = useState<ApprovalItem[]>(() =>
    safeReadStorage<ApprovalItem[]>(STORAGE_KEYS.approvals, INITIAL_APPROVALS, isApprovalsArray)
  );
  const [team, setTeam] = useState<TeamMember[]>(() =>
    safeReadStorage<TeamMember[]>(STORAGE_KEYS.team, INITIAL_TEAM, isTeamArray)
  );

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

  const createTransfer = (payload: TransferPayload) => {
    const targetAcc = accounts.find((a) => a.id === payload.accountId) ?? accounts[0];
    if (!targetAcc) return;

    const cleanCounterparty = sanitizePlainText(payload.counterparty, 120);
    const cleanNotes = sanitizePlainText(payload.notes, 240);
    const safeAmount = Math.round(Math.max(0.01, payload.amount) * 100) / 100;
    const requiresApproval = payload.type === 'debit' && safeAmount > 50000;
    const refNumber = `ML-2026-${Math.floor(8850 + Math.random() * 900)}`;

    const newTx: LedgerTransaction = {
      id: `tx-${Date.now()}`,
      reference: refNumber,
      date: new Date().toISOString().slice(0, 10),
      counterparty: cleanCounterparty,
      category: payload.category,
      entity: targetAcc.entity,
      accountMask: targetAcc.mask,
      rail: payload.rail,
      amount: safeAmount,
      type: payload.type,
      status: requiresApproval ? 'Pending' : 'Settled',
      reconciled: !requiresApproval,
      notes:
        cleanNotes ||
        (requiresApproval
          ? 'Queued for secondary controller sign-off.'
          : 'Settled via direct rail.'),
    };

    setTransactions((prev) => [newTx, ...prev]);

    if (requiresApproval) {
      const approvalRail = payload.rail === 'SEPA' ? 'SWIFT' : payload.rail;
      const newApproval: ApprovalItem = {
        id: `apr-${Date.now()}`,
        reference: refNumber,
        beneficiary: cleanCounterparty,
        entity: targetAcc.entity,
        rail: approvalRail,
        amount: safeAmount,
        requestedBy: 'Elena Vance',
        submittedAt: 'Just now',
        purpose: cleanNotes || payload.category,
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
                    ? acc.balance + safeAmount
                    : Math.max(0, acc.balance - safeAmount),
              }
            : acc
        )
      );
    }
  };

  const toggleReconciled = (txId: string) => {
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

  const toggleSweep = (sweepId: string) => {
    setSweepRules((prev) =>
      prev.map((rule) => (rule.id === sweepId ? { ...rule, enabled: !rule.enabled } : rule))
    );
  };

  const addSweepRule = (rule: Omit<SweepRule, 'id' | 'lastExecuted' | 'totalSweptYtd'>) => {
    const next: SweepRule = {
      ...rule,
      name: sanitizePlainText(rule.name, 120),
      id: `swp-${Date.now()}`,
      lastExecuted: 'Scheduled',
      totalSweptYtd: 0,
    };
    setSweepRules((prev) => [next, ...prev]);
  };

  const decideApproval = (approvalId: string, decision: 'Approved' | 'On Hold') => {
    const target = approvals.find((a) => a.id === approvalId);
    setApprovals((prev) =>
      prev.map((a) => (a.id === approvalId ? { ...a, state: decision } : a))
    );

    if (target && decision === 'Approved') {
      setTransactions((prev) =>
        prev.map((tx) =>
          tx.reference === target.reference ||
          tx.counterparty.includes(target.beneficiary.split(' ')[0])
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

  const changeMemberRole = (memberId: string, role: TeamMember['role']) => {
    setTeam((prev) => prev.map((m) => (m.id === memberId ? { ...m, role } : m)));
  };

  const inviteMember = (payload: {
    name: string;
    email: string;
    role: TeamMember['role'];
    entityScope: string;
  }) => {
    const nextMember: TeamMember = {
      id: `tm-${Date.now()}`,
      name: sanitizePlainText(payload.name, 80),
      email: sanitizePlainText(payload.email, 254).toLowerCase(),
      role: payload.role,
      entityScope: payload.entityScope,
      avatarUrl: ASSETS.avatarMarcus,
      lastActive: 'Invite sent',
      twoFactor: false,
    };
    setTeam((prev) => [...prev, nextMember]);
  };

  const resetDemoData = () => {
    setAccounts(INITIAL_ACCOUNTS);
    setTransactions(INITIAL_TRANSACTIONS);
    setSweepRules(INITIAL_SWEEP_RULES);
    setApprovals(INITIAL_APPROVALS);
    setTeam(INITIAL_TEAM);
  };

  return {
    view,
    setView,
    isDark,
    toggleTheme: () => setIsDark((prev) => !prev),
    accounts,
    transactions,
    sweepRules,
    approvals,
    team,
    createTransfer,
    toggleReconciled,
    toggleSweep,
    addSweepRule,
    decideApproval,
    changeMemberRole,
    inviteMember,
    resetDemoData,
  };
}
