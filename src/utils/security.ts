import type {
  AppView,
  ApprovalItem,
  LedgerTransaction,
  SweepRule,
  TeamMember,
  TreasuryAccount,
} from '../types';

const CONTROL_CHARS_RE = /[\u0000-\u001F\u007F]/g;
const FORMULA_PREFIX_RE = /^[=+\-@\t\r]/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Strips control characters, trims whitespace, and enforces a bounded length
 * to prevent oversized or malformed UI strings.
 */
export function sanitizePlainText(input: string, maxLength = 160): string {
  return input.replace(CONTROL_CHARS_RE, '').trim().slice(0, maxLength);
}

/**
 * Validates a corporate/work email address with strict RFC length limits.
 */
export function isValidWorkEmail(email: string): boolean {
  const cleaned = sanitizePlainText(email, 254);
  return cleaned.length <= 254 && EMAIL_RE.test(cleaned);
}

/**
 * Escapes CSV cells against RFC 4180 delimiters and neutralizes spreadsheet
 * formula injection (CWE-1236) by prefixing dangerous leading characters.
 */
export function sanitizeCsvCell(value: string | number | boolean): string {
  const raw = String(value).replace(/\r?\n/g, ' ');
  const neutralized = FORMULA_PREFIX_RE.test(raw) ? `'${raw}` : raw;
  const escaped = neutralized.replace(/"/g, '""');
  return `"${escaped}"`;
}

/**
 * Safely reads and validates persisted JSON state from localStorage,
 * stripping prototype-pollution keys and falling back when schema checks fail.
 */
export function safeReadStorage<T>(
  key: string,
  fallback: T,
  validate: (value: unknown) => value is T
): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed: unknown = JSON.parse(raw, (prop, val: unknown) => {
      if (prop === '__proto__' || prop === 'constructor' || prop === 'prototype') {
        return undefined;
      }
      return val;
    });
    return validate(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

export function isAppView(val: unknown): val is AppView {
  return val === 'landing' || val === 'dashboard';
}

export function isBoolean(val: unknown): val is boolean {
  return typeof val === 'boolean';
}

function isObjectRecord(val: unknown): val is Record<string, unknown> {
  return typeof val === 'object' && val !== null && !Array.isArray(val);
}

export function isAccountsArray(val: unknown): val is TreasuryAccount[] {
  return (
    Array.isArray(val) &&
    val.every(
      (item) =>
        isObjectRecord(item) &&
        typeof item.id === 'string' &&
        typeof item.institution === 'string' &&
        typeof item.balance === 'number' &&
        Number.isFinite(item.balance) &&
        item.balance >= 0
    )
  );
}

export function isTransactionsArray(val: unknown): val is LedgerTransaction[] {
  return (
    Array.isArray(val) &&
    val.every(
      (item) =>
        isObjectRecord(item) &&
        typeof item.id === 'string' &&
        typeof item.reference === 'string' &&
        typeof item.counterparty === 'string' &&
        typeof item.amount === 'number' &&
        Number.isFinite(item.amount) &&
        item.amount >= 0 &&
        (item.type === 'credit' || item.type === 'debit') &&
        (item.status === 'Settled' || item.status === 'Pending' || item.status === 'Flagged')
    )
  );
}

export function isSweepRulesArray(val: unknown): val is SweepRule[] {
  return (
    Array.isArray(val) &&
    val.every(
      (item) =>
        isObjectRecord(item) &&
        typeof item.id === 'string' &&
        typeof item.name === 'string' &&
        typeof item.thresholdAmount === 'number' &&
        Number.isFinite(item.thresholdAmount) &&
        typeof item.enabled === 'boolean'
    )
  );
}

export function isApprovalsArray(val: unknown): val is ApprovalItem[] {
  return (
    Array.isArray(val) &&
    val.every(
      (item) =>
        isObjectRecord(item) &&
        typeof item.id === 'string' &&
        typeof item.beneficiary === 'string' &&
        typeof item.amount === 'number' &&
        Number.isFinite(item.amount) &&
        (item.state === 'Awaiting Dual Control' ||
          item.state === 'Approved' ||
          item.state === 'On Hold')
    )
  );
}

export function isTeamArray(val: unknown): val is TeamMember[] {
  return (
    Array.isArray(val) &&
    val.every(
      (item) =>
        isObjectRecord(item) &&
        typeof item.id === 'string' &&
        typeof item.name === 'string' &&
        typeof item.email === 'string' &&
        typeof item.role === 'string'
    )
  );
}
