import { describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../App';

describe('DashboardLayout & end-to-end workflows', () => {
  it('transitions from landing to dashboard, filters transactions, and supports keyboard drawer inspection', async () => {
    const user = userEvent.setup();
    localStorage.setItem('meridian_view_v1', JSON.stringify('dashboard'));

    render(<App />);

    expect(
      screen.getByRole('heading', { name: /Treasury Cash Position Overview/i })
    ).toBeInTheDocument();

    const overviewNav = screen.getByRole('button', { name: 'Overview' });
    expect(overviewNav).toHaveAttribute('aria-current', 'page');

    // Switch chart range
    const ytdButton = screen.getByRole('button', { name: 'YTD' });
    await user.click(ytdButton);
    expect(ytdButton).toHaveAttribute('aria-pressed', 'true');

    // Navigate to Transactions
    await user.click(screen.getByRole('button', { name: 'Transactions' }));
    expect(
      screen.getByRole('heading', { name: /General Ledger Transactions/i })
    ).toBeInTheDocument();

    // Search filter + empty state + clear filters
    const searchInput = screen.getByLabelText(/Search ledger transactions/i);
    await user.type(searchInput, 'NONEXISTENT_ENTITY');
    expect(
      screen.getByText(/No ledger entries match your current filter/i)
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Clear Filters' }));
    expect(screen.getByText('Apex Semiconductor Supply')).toBeInTheDocument();

    // Open TransactionDrawer with keyboard Enter and close with Escape
    const firstRow = screen.getByRole('row', {
      name: /Inspect transaction ML-2026-8841/i,
    });
    firstRow.focus();
    await user.keyboard('{Enter}');
    const dialog = screen.getByRole('dialog');
    expect(within(dialog).getByText('Apex Semiconductor Supply')).toBeInTheDocument();

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('queues high-value transfers for dual-control approval and settles upon approval', async () => {
    const user = userEvent.setup();
    localStorage.setItem('meridian_view_v1', JSON.stringify('dashboard'));

    render(<App />);

    await user.click(screen.getByRole('button', { name: /New Transfer/i }));
    const modal = screen.getByRole('dialog');
    await user.type(within(modal).getByLabelText(/Counterparty/i), 'Orbital Logistics');
    await user.type(within(modal).getByLabelText(/Amount/i), '75000');
    expect(within(modal).getByText(/Dual-control policy applies/i)).toBeInTheDocument();

    await user.click(within(modal).getByRole('button', { name: /Queue for Approval/i }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    // Open Approvals queue and approve the new item
    await user.click(screen.getByRole('button', { name: /Approvals/i }));
    expect(screen.getByText('Orbital Logistics')).toBeInTheDocument();

    const approveButtons = screen.getAllByRole('button', { name: /Approve & Release/i });
    await user.click(approveButtons[0]);
    expect(screen.getByText('Approved')).toBeInTheDocument();
  });

  it('manages sweep rule toggles and team member invitations', async () => {
    const user = userEvent.setup();
    localStorage.setItem('meridian_view_v1', JSON.stringify('dashboard'));

    render(<App />);

    // Sweeps toggle
    await user.click(screen.getByRole('button', { name: 'Treasury Sweeps' }));
    const firstSwitch = screen.getAllByRole('switch')[0];
    expect(firstSwitch).toHaveAttribute('aria-checked', 'true');
    await user.click(firstSwitch);
    expect(firstSwitch).toHaveAttribute('aria-checked', 'false');

    // Team invite validation & submission
    await user.click(screen.getByRole('button', { name: /Team & Access/i }));
    await user.click(screen.getByRole('button', { name: /Invite Team Member/i }));
    await user.type(screen.getByLabelText(/Full Name/i), 'Clara Hendriks');
    await user.type(screen.getByLabelText(/Corporate Email/i), 'clara@meridianledger.io');
    await user.click(screen.getByRole('button', { name: /Send Provisioning Invite/i }));

    expect(screen.getByText('Clara Hendriks')).toBeInTheDocument();
  });
});
