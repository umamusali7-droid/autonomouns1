export type AppView = 'landing' | 'dashboard';

export type DashboardSection = 'overview' | 'transactions' | 'sweeps' | 'approvals' | 'team';

export type TransactionStatus = 'Settled' | 'Pending' | 'Flagged';

export type DateRangeKey = '7D' | '30D' | '90D' | 'YTD';

export interface TreasuryAccount {
  id: string;
  institution: string;
  accountName: string;
  mask: string;
  entity: string;
  currency: 'USD' | 'EUR' | 'GBP';
  balance: number;
  dailyChangePct: number;
  lastSynced: string;
}

export interface LedgerTransaction {
  id: string;
  reference: string;
  date: string;
  counterparty: string;
  category: string;
  entity: string;
  accountMask: string;
  rail: 'Fedwire' | 'ACH' | 'SEPA' | 'SWIFT';
  amount: number;
  type: 'credit' | 'debit';
  status: TransactionStatus;
  reconciled: boolean;
  notes?: string;
}

export interface SweepRule {
  id: string;
  name: string;
  sourceAccount: string;
  destinationAccount: string;
  thresholdAmount: number;
  targetYieldPct: number;
  cadence: 'Daily 17:00 EST' | 'Weekly Friday' | 'Threshold Triggered';
  enabled: boolean;
  lastExecuted: string;
  totalSweptYtd: number;
}

export interface ApprovalItem {
  id: string;
  reference: string;
  beneficiary: string;
  entity: string;
  rail: 'Fedwire' | 'SWIFT' | 'ACH';
  amount: number;
  requestedBy: string;
  submittedAt: string;
  purpose: string;
  state: 'Awaiting Dual Control' | 'Approved' | 'On Hold';
}

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: 'Treasury Admin' | 'Controller' | 'Approver' | 'Analyst';
  entityScope: string;
  avatarUrl: string;
  lastActive: string;
  twoFactor: boolean;
}

export interface CashFlowPoint {
  label: string;
  inflow: number;
  outflow: number;
}
