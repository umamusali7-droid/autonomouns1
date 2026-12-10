import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { LandingPage } from '../components/LandingPage';

describe('LandingPage', () => {
  it('renders skip link, 3-zone top bar, hero headline, and triggers dashboard navigation', async () => {
    const user = userEvent.setup();
    const onOpenDashboard = vi.fn();
    const onToggleTheme = vi.fn();

    render(
      <LandingPage
        onOpenDashboard={onOpenDashboard}
        isDark={false}
        onToggleTheme={onToggleTheme}
      />
    );

    expect(screen.getByText('Skip to main content')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', {
        name: /Institutional cash control across every entity and currency/i,
      })
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Open Live Dashboard/i }));
    expect(onOpenDashboard).toHaveBeenCalledTimes(1);
  });

  it('switches rail samples and billing cadence with aria-pressed states', async () => {
    const user = userEvent.setup();
    render(
      <LandingPage
        onOpenDashboard={vi.fn()}
        isDark={false}
        onToggleTheme={vi.fn()}
      />
    );

    const sepaBtn = screen.getByRole('button', { name: 'SEPA' });
    await user.click(sepaBtn);
    expect(sepaBtn).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText('Nordic Logistics Group')).toBeInTheDocument();

    const monthlyBtn = screen.getByRole('button', { name: 'Monthly' });
    await user.click(monthlyBtn);
    expect(monthlyBtn).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText('$1,290')).toBeInTheDocument();
  });

  it('validates lead capture form and confirms valid submissions', async () => {
    const user = userEvent.setup();
    render(
      <LandingPage
        onOpenDashboard={vi.fn()}
        isDark={false}
        onToggleTheme={vi.fn()}
      />
    );

    await user.click(screen.getByRole('button', { name: /Schedule Discovery Call/i }));
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Please enter your company or entity name.'
    );

    await user.type(screen.getByLabelText(/Company or Entity Name/i), 'Apex Robotics');
    await user.type(screen.getByLabelText(/Work Email/i), 'bad-email');
    await user.click(screen.getByRole('button', { name: /Schedule Discovery Call/i }));
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Please enter a valid work email address.'
    );

    const emailInput = screen.getByLabelText(/Work Email/i);
    await user.clear(emailInput);
    await user.type(emailInput, 'cfo@apexrobotics.com');
    await user.click(screen.getByRole('button', { name: /Schedule Discovery Call/i }));

    expect(screen.getByRole('status')).toHaveTextContent('Discovery walkthrough confirmed');
    expect(screen.getByRole('status')).toHaveTextContent('cfo@apexrobotics.com');
  });
});
