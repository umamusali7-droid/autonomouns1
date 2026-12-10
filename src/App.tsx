import { DashboardLayout } from './components/DashboardLayout';
import { LandingPage } from './components/LandingPage';
import { useTreasuryState } from './hooks/useTreasuryState';

export default function App() {
  const {
    view,
    setView,
    isDark,
    toggleTheme,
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
  } = useTreasuryState();

  const handleOpenDashboard = () => {
    setView('dashboard');
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const handleBackToLanding = () => {
    setView('landing');
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  if (view === 'dashboard') {
    return (
      <DashboardLayout
        onBackToLanding={handleBackToLanding}
        isDark={isDark}
        onToggleTheme={toggleTheme}
        accounts={accounts}
        transactions={transactions}
        sweepRules={sweepRules}
        approvals={approvals}
        team={team}
        onCreateTransfer={createTransfer}
        onToggleReconciled={toggleReconciled}
        onToggleSweep={toggleSweep}
        onAddSweepRule={addSweepRule}
        onApprovalDecision={decideApproval}
        onChangeMemberRole={changeMemberRole}
        onInviteMember={inviteMember}
        onResetDemoData={resetDemoData}
      />
    );
  }

  return (
    <LandingPage
      onOpenDashboard={handleOpenDashboard}
      isDark={isDark}
      onToggleTheme={toggleTheme}
    />
  );
}
