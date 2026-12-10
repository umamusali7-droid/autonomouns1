import { describe, expect, it } from 'vitest';
import { formatCompactCurrency, formatCurrency } from '../utils/formatters';
import {
  isAccountsArray,
  isAppView,
  isTransactionsArray,
  isValidWorkEmail,
  safeReadStorage,
  sanitizeCsvCell,
  sanitizePlainText,
} from '../utils/security';

describe('formatters', () => {
  it('formats USD, EUR, and GBP with two decimals', () => {
    expect(formatCurrency(18420500.4, 'USD')).toBe('$18,420,500.40');
    expect(formatCurrency(6940210.85, 'EUR')).toContain('6,940,210.85');
    expect(formatCurrency(4125800, 'GBP')).toContain('4,125,800.00');
  });

  it('formats compact currency cleanly', () => {
    expect(formatCompactCurrency(14800000, 'USD')).toBe('$14.80M');
  });
});

describe('security utilities', () => {
  it('strips control characters and enforces max length in sanitizePlainText', () => {
    expect(sanitizePlainText('  Northstar\u0000\u0007 Inc.  ', 20)).toBe('Northstar Inc.');
    expect(sanitizePlainText('abcdefghij', 5)).toBe('abcde');
  });

  it('validates corporate email format strictly', () => {
    expect(isValidWorkEmail('elena.vance@meridianledger.io')).toBe(true);
    expect(isValidWorkEmail('invalid-email')).toBe(false);
    expect(isValidWorkEmail('a@b.c')).toBe(false);
    expect(isValidWorkEmail('')).toBe(false);
  });

  it('neutralizes CSV spreadsheet formula injection and escapes quotes', () => {
    expect(sanitizeCsvCell('=CMD("calc")')).toBe(`"'=CMD(""calc"")"`);
    expect(sanitizeCsvCell('+SUM(A1:A2)')).toBe(`"'+SUM(A1:A2)"`);
    expect(sanitizeCsvCell('-100')).toBe(`"'-100"`);
    expect(sanitizeCsvCell('@HYPERLINK')).toBe(`"'@HYPERLINK"`);
    expect(sanitizeCsvCell('Apex "Semiconductor"\nSupply')).toBe(`"Apex ""Semiconductor"" Supply"`);
  });

  it('rejects tampered localStorage payloads and malformed schemas', () => {
    localStorage.setItem('bad_json', '{not valid json');
    expect(safeReadStorage('bad_json', 'landing', isAppView)).toBe('landing');

    localStorage.setItem('bad_view', JSON.stringify('admin_hack'));
    expect(safeReadStorage('bad_view', 'landing', isAppView)).toBe('landing');

    localStorage.setItem(
      'bad_accounts',
      JSON.stringify([{ id: 'acc-1', institution: 'Bank', balance: -500 }])
    );
    expect(safeReadStorage('bad_accounts', [], isAccountsArray)).toEqual([]);

    localStorage.setItem(
      'bad_tx',
      JSON.stringify([{ id: '1', reference: 'R1', counterparty: 'X', amount: 10, type: 'credit', status: 'Hacked' }])
    );
    expect(safeReadStorage('bad_tx', [], isTransactionsArray)).toEqual([]);
  });

  it('strips prototype-pollution keys when parsing JSON from storage', () => {
    localStorage.setItem(
      'proto_test',
      '{"__proto__":{"polluted":true},"id":"acc-1","institution":"Bank","balance":100}'
    );
    const result = safeReadStorage(
      'proto_test',
      [],
      (v): v is unknown[] => Array.isArray(v)
    );
    expect(result).toEqual([]);
    expect(({} as Record<string, unknown>).polluted).toBeUndefined();
  });
});
