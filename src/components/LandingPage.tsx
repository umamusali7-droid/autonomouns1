import { useEffect, useState } from 'react';
import { ArrowRight, Check, Menu, Moon, Sun, X } from 'lucide-react';
import { ASSETS } from '../data/treasuryData';
import { formatCurrency } from '../utils/formatters';
import { isValidWorkEmail, sanitizePlainText } from '../utils/security';
import { ResilientImage } from './ResilientImage';

interface LandingPageProps {
  onOpenDashboard: () => void;
  isDark: boolean;
  onToggleTheme: () => void;
}

type RailPreview = 'Fedwire' | 'SEPA' | 'ACH';

const RAIL_SAMPLES: Record<
  RailPreview,
  Array<{ id: string; entity: string; counterparty: string; amount: number; status: string }>
> = {
  Fedwire: [
    { id: 'ML-8841', entity: 'US Holdings', counterparty: 'Apex Semiconductor', amount: 428500, status: 'Matched · 0.4s' },
    { id: 'ML-8838', entity: 'US Holdings', counterparty: 'Treasury T-Bill Ladder', amount: 164820.25, status: 'Matched · 0.2s' },
    { id: 'ML-8836', entity: 'US Holdings', counterparty: 'Helios Retail Partners', amount: 892000, status: 'Matched · 0.5s' },
  ],
  SEPA: [
    { id: 'ML-8840', entity: 'Europe GmbH', counterparty: 'Nordic Logistics Group', amount: 1185000, status: 'Matched · 0.6s' },
    { id: 'ML-8835', entity: 'Europe GmbH', counterparty: 'Munich Facility Payroll', amount: 512400, status: 'Matched · 0.3s' },
    { id: 'ML-8829', entity: 'Europe GmbH', counterparty: 'Rheinland Energy AG', amount: 94210, status: 'Matched · 0.4s' },
  ],
  ACH: [
    { id: 'ML-8839', entity: 'US Holdings', counterparty: 'CloudScale Infrastructure', amount: 142300.5, status: 'Pending Clearing' },
    { id: 'ML-8831', entity: 'US Holdings', counterparty: 'Mercer Benefits Trust', amount: 68400, status: 'Matched · 0.8s' },
    { id: 'ML-8824', entity: 'US Holdings', counterparty: 'Pacific Freight Lines', amount: 53920, status: 'Matched · 0.7s' },
  ],
};

export function LandingPage({ onOpenDashboard, isDark, onToggleTheme }: LandingPageProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeRail, setActiveRail] = useState<RailPreview>('Fedwire');
  const [billingCadence, setBillingCadence] = useState<'monthly' | 'annual'>('annual');

  const [workEmail, setWorkEmail] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [selectedPlan, setSelectedPlan] = useState('For Scaling Finance Teams');
  const [formError, setFormError] = useState<string | null>(null);
  const [formSubmitted, setFormSubmitted] = useState(false);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen]);

  const handlePlanSelect = (planTitle: string) => {
    setSelectedPlan(planTitle);
    const contactEl = document.getElementById('contact');
    contactEl?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleLeadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedCompany = sanitizePlainText(companyName, 120);
    const cleanedEmail = sanitizePlainText(workEmail, 254);

    if (!cleanedCompany) {
      setFormError('Please enter your company or entity name.');
      return;
    }
    if (!isValidWorkEmail(cleanedEmail)) {
      setFormError('Please enter a valid work email address.');
      return;
    }
    setCompanyName(cleanedCompany);
    setWorkEmail(cleanedEmail);
    setFormError(null);
    setFormSubmitted(true);
  };

  const pricingTiers = [
    {
      name: 'For Seed & Series A',
      monthly: 490,
      annual: 390,
      summary: 'Automated cash visibility and daily bank feed reconciliation for single-entity teams.',
      limits: [
        'Up to 5 direct bank connections',
        'Daily automated ERP ledger sync',
        'Single approval workflow & audit log',
        '90-day cash position forecasting',
      ],
      cta: 'Explore Core Workspace',
      featured: false,
    },
    {
      name: 'For Scaling Finance Teams',
      monthly: 1290,
      annual: 1030,
      summary: 'Multi-entity consolidation, programmable liquidity sweeps, and dual-control wire governance.',
      limits: [
        'Up to 25 bank connections across USD, EUR, GBP',
        'Real-time Fedwire, ACH, and SEPA matching',
        'Automated overnight T-bill yield sweeps',
        'Hardware-key dual approval routing',
      ],
      cta: 'Launch Team Workspace',
      featured: true,
    },
    {
      name: 'For Multi-Entity Enterprises',
      monthly: 2900,
      annual: 2320,
      summary: 'Custom ERP integrations, intercompany netting, and dedicated treasury onboarding support.',
      limits: [
        'Unlimited entities and global bank feeds',
        'Automated intercompany ledger eliminations',
        'Custom NetSuite, SAP, and Workday connectors',
        'Dedicated treasury solutions engineer',
      ],
      cta: 'Request Enterprise Terms',
      featured: false,
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 transition-colors duration-200">
      <a
        href="#top"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:bg-blue-700 focus:text-white focus:rounded-lg focus:text-sm focus:font-medium"
      >
        Skip to main content
      </a>

      {/* Top Bar: Strict 3-zone contract */}
      <header className="sticky top-0 z-40 h-16 bg-slate-50/90 dark:bg-slate-950/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="font-display text-lg font-bold tracking-tight text-slate-950 dark:text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 rounded"
          >
            Meridian Ledger
          </a>

          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600 dark:text-slate-300">
            <a
              href="#capabilities"
              className="hover:text-slate-950 dark:hover:text-white underline-offset-4 hover:underline transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 rounded px-1"
            >
              Capabilities
            </a>
            <a
              href="#outcomes"
              className="hover:text-slate-950 dark:hover:text-white underline-offset-4 hover:underline transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 rounded px-1"
            >
              Outcomes
            </a>
            <a
              href="#pricing"
              className="hover:text-slate-950 dark:hover:text-white underline-offset-4 hover:underline transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 rounded px-1"
            >
              Pricing
            </a>
            <a
              href="#contact"
              className="hover:text-slate-950 dark:hover:text-white underline-offset-4 hover:underline transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 rounded px-1"
            >
              Contact
            </a>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenDashboard}
              className="hidden sm:inline-flex items-center gap-2 px-4 py-2 min-h-[40px] text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-950"
            >
              Open Dashboard
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-900 cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" aria-hidden="true" /> : <Menu className="w-5 h-5" aria-hidden="true" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <nav
            aria-label="Mobile navigation"
            className="md:hidden bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 py-4 space-y-2"
          >
            <a
              href="#capabilities"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2.5 px-3 text-sm font-medium text-slate-700 dark:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Capabilities
            </a>
            <a
              href="#outcomes"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2.5 px-3 text-sm font-medium text-slate-700 dark:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Outcomes
            </a>
            <a
              href="#pricing"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2.5 px-3 text-sm font-medium text-slate-700 dark:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Pricing
            </a>
            <a
              href="#contact"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2.5 px-3 text-sm font-medium text-slate-700 dark:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Contact
            </a>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenDashboard();
              }}
              className="w-full mt-2 inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
            >
              Open Dashboard
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </nav>
        )}
      </header>

      <main id="top">
        {/* Hero Section */}
        <section aria-label="Introduction" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-16 lg:pt-20 lg:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch gap-10 lg:gap-12">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400 mb-4 flex flex-wrap items-center gap-x-2 gap-y-1">
                <span>SOC 2 Type II Audited</span>
                <span aria-hidden="true">·</span>
                <span>Multi-Entity Consolidation</span>
                <span aria-hidden="true">·</span>
                <span>42 Direct Bank Feeds</span>
              </p>

              <h1 className="font-display text-[clamp(2.25rem,4vw,3.75rem)] leading-[1.08] tracking-tight font-semibold text-slate-950 dark:text-white text-balance mb-6">
                Institutional cash control across every entity and currency.
              </h1>

              <p className="text-base sm:text-lg leading-relaxed text-slate-600 dark:text-slate-300 max-w-xl mb-8">
                Meridian Ledger unifies commercial bank feeds, automates Fedwire and SEPA reconciliation, and sweeps idle operating cash into yield-bearing treasuries without manual spreadsheet exports.
              </p>

              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={onOpenDashboard}
                  className="inline-flex items-center gap-2.5 px-6 py-3 min-h-[44px] text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-950"
                >
                  Open Live Dashboard
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
                <a
                  href="#contact"
                  className="inline-flex items-center px-5 py-3 min-h-[44px] text-sm font-medium text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-500 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
                >
                  Schedule Discovery Call
                </a>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-72 sm:h-96 lg:h-full w-full overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-200 dark:bg-slate-900">
                <ResilientImage
                  src={ASSETS.heroWorkspace}
                  alt="Meridian Ledger corporate treasury operations room overlooking city skyline"
                  className="w-full h-full object-cover"
                  fallbackLabel="Meridian Ledger Treasury Operations Studio"
                />
              </div>
            </div>
          </div>

          <div className="mt-14 pt-10 border-t border-b border-slate-200 dark:border-slate-800 pb-10 grid grid-cols-2 lg:grid-cols-4 gap-8">
            <div>
              <div className="font-mono tabular-nums text-2xl sm:text-3xl font-semibold text-slate-950 dark:text-white">
                $14.8B
              </div>
              <div className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                Annual transaction volume reconciled
              </div>
            </div>
            <div>
              <div className="font-mono tabular-nums text-2xl sm:text-3xl font-semibold text-slate-950 dark:text-white">
                99.94%
              </div>
              <div className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                Automated bank-to-ERP match accuracy
              </div>
            </div>
            <div>
              <div className="font-mono tabular-nums text-2xl sm:text-3xl font-semibold text-slate-950 dark:text-white">
                11 min
              </div>
              <div className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                Median daily close consolidation window
              </div>
            </div>
            <div>
              <div className="font-mono tabular-nums text-2xl sm:text-3xl font-semibold text-slate-950 dark:text-white">
                140+
              </div>
              <div className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                Multi-entity finance teams operating daily
              </div>
            </div>
          </div>
        </section>

        {/* Capabilities Bento Grid */}
        <section id="capabilities" aria-labelledby="capabilities-heading" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-medium text-blue-700 dark:text-blue-400 mb-2">
              Core Treasury Architecture
            </p>
            <h2 id="capabilities-heading" className="font-display text-2xl sm:text-4xl font-semibold tracking-tight text-slate-950 dark:text-white text-balance">
              Built for controllers who reconcile every dollar to the cent.
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8 flex flex-col justify-between">
              <div>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                  <div>
                    <h3 className="font-display text-xl font-semibold text-slate-950 dark:text-white">
                      01. Automated Multi-Bank Reconciliation
                    </h3>
                    <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-xl">
                      Normalize BAI2, ISO 20022, and direct API feeds into one structured ledger. Filter live settlement rails below to inspect how rule matching works.
                    </p>
                  </div>

                  <div role="group" aria-label="Select payment rail sample" className="inline-flex items-center p-1 bg-slate-100 dark:bg-slate-800 rounded-lg self-start shrink-0">
                    {(['Fedwire', 'SEPA', 'ACH'] as RailPreview[]).map((rail) => (
                      <button
                        key={rail}
                        type="button"
                        aria-pressed={activeRail === rail}
                        onClick={() => setActiveRail(rail)}
                        className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 ${
                          activeRail === rail
                            ? 'bg-white dark:bg-slate-950 text-slate-950 dark:text-white shadow-sm'
                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white'
                        }`}
                      >
                        {rail}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="overflow-x-auto border-t border-slate-200 dark:border-slate-800">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                        <th scope="col" className="py-2.5 pr-4 font-medium">Reference</th>
                        <th scope="col" className="py-2.5 px-4 font-medium">Entity</th>
                        <th scope="col" className="py-2.5 px-4 font-medium">Counterparty</th>
                        <th scope="col" className="py-2.5 px-4 font-medium text-right">Amount</th>
                        <th scope="col" className="py-2.5 pl-4 font-medium text-right">Match</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-sm">
                      {RAIL_SAMPLES[activeRail].map((row) => (
                        <tr key={row.id} className="h-10">
                          <td className="py-2.5 pr-4 font-mono text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap">
                            {row.id}
                          </td>
                          <td className="py-2.5 px-4 text-slate-600 dark:text-slate-400 whitespace-nowrap">
                            {row.entity}
                          </td>
                          <td className="py-2.5 px-4 font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
                            {row.counterparty}
                          </td>
                          <td className="py-2.5 px-4 font-mono tabular-nums text-right text-slate-900 dark:text-slate-100 whitespace-nowrap">
                            {formatCurrency(row.amount)}
                          </td>
                          <td className="py-2.5 pl-4 text-right text-xs font-medium text-emerald-700 dark:text-emerald-400 whitespace-nowrap">
                            {row.status}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8 flex flex-col justify-between">
              <div>
                <h3 className="font-display text-xl font-semibold text-slate-950 dark:text-white">
                  02. Programmable Liquidity Sweeps
                </h3>
                <p className="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                  Route excess operating balances above custom working-capital thresholds into overnight Treasury bill ladders at 17:00 EST automatically.
                </p>
              </div>
              <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800 flex items-baseline justify-between">
                <span className="text-xs text-slate-500 dark:text-slate-400">Net portfolio yield</span>
                <span className="font-mono tabular-nums text-2xl font-semibold text-slate-950 dark:text-white">
                  4.82% APY
                </span>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8 flex flex-col justify-between">
              <div>
                <h3 className="font-display text-xl font-semibold text-slate-950 dark:text-white">
                  03. Dual-Control Wire Governance
                </h3>
                <p className="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                  Enforce threshold-based sign-off rules across Fedwire and SWIFT releases. Every signature is cryptographically timestamped for external auditors.
                </p>
              </div>
              <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800 flex items-baseline justify-between">
                <span className="text-xs text-slate-500 dark:text-slate-400">Policy threshold</span>
                <span className="font-mono tabular-nums text-lg font-semibold text-slate-950 dark:text-white">
                  &gt; $50,000.00
                </span>
              </div>
            </div>

            <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              <div className="md:col-span-7">
                <h3 className="font-display text-xl font-semibold text-slate-950 dark:text-white">
                  04. Multi-Currency Cash Forecasting
                </h3>
                <p className="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                  Track projected 13-week inflows and outflows across USD, EUR, and GBP vaults. Model FX sensitivity and upcoming payroll runs before initiating intercompany transfers.
                </p>
                <button
                  type="button"
                  onClick={onOpenDashboard}
                  className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-blue-700 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 rounded"
                >
                  Inspect interactive forecast in dashboard
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
              <div className="md:col-span-5 h-48 sm:h-56 overflow-hidden rounded-lg border border-slate-200 dark:border-slate-800">
                <ResilientImage
                  src={ASSETS.capabilitySculpture}
                  alt="Precision geometric brushed steel and glass structural sculpture"
                  className="w-full h-full object-cover"
                  fallbackLabel="Multi-Currency Treasury Architecture"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Outcomes & Attributable Customer Proof */}
        <section id="outcomes" aria-labelledby="outcomes-heading" className="border-t border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
            <div className="max-w-2xl mb-12">
              <p className="text-xs font-medium text-blue-700 dark:text-blue-400 mb-2">
                Verified Customer Outcomes
              </p>
              <h2 id="outcomes-heading" className="font-display text-2xl sm:text-4xl font-semibold tracking-tight text-slate-950 dark:text-white text-balance">
                Measurable balance-sheet impact within the first quarter.
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <article className="flex flex-col justify-between border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 rounded-xl p-6">
                <div>
                  <div className="font-mono tabular-nums text-2xl font-semibold text-slate-950 dark:text-white mb-2">
                    -68% Close Time
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
                    Northstar Freight · 14 Legal Entities
                  </p>
                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    &ldquo;Before Meridian, our controllers spent six business days downloading CSVs from nine banks. Automated BAI2 matching cut our month-end close from nine days to under three.&rdquo;
                  </p>
                </div>
                <div className="mt-6 pt-5 border-t border-slate-200 dark:border-slate-800 flex items-center gap-3">
                  <ResilientImage
                    src={ASSETS.avatarElena}
                    alt="Elena Vance portrait"
                    className="w-10 h-10 rounded-full object-cover shrink-0"
                  />
                  <div>
                    <div className="text-sm font-semibold text-slate-950 dark:text-white">Elena Vance</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">VP of Finance, Northstar Freight</div>
                  </div>
                </div>
              </article>

              <article className="flex flex-col justify-between border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 rounded-xl p-6">
                <div>
                  <div className="font-mono tabular-nums text-2xl font-semibold text-slate-950 dark:text-white mb-2">
                    +$1.4M Annual Yield
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
                    Kestrel Manufacturing · $180M ARR
                  </p>
                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    &ldquo;Idle balances sitting in regional checking accounts now sweep automatically at 5 PM EST. The incremental treasury yield covered our entire finance software stack in 19 days.&rdquo;
                  </p>
                </div>
                <div className="mt-6 pt-5 border-t border-slate-200 dark:border-slate-800 flex items-center gap-3">
                  <ResilientImage
                    src={ASSETS.avatarMarcus}
                    alt="Marcus Thorne portrait"
                    className="w-10 h-10 rounded-full object-cover shrink-0"
                  />
                  <div>
                    <div className="text-sm font-semibold text-slate-950 dark:text-white">Marcus Thorne</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">Chief Accounting Officer, Kestrel</div>
                  </div>
                </div>
              </article>

              <article className="flex flex-col justify-between border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 rounded-xl p-6">
                <div>
                  <div className="font-mono tabular-nums text-2xl font-semibold text-slate-950 dark:text-white mb-2">
                    Zero Audit Exceptions
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
                    Nordic Grid Systems · EU &amp; UK Operations
                  </p>
                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    &ldquo;Every SEPA batch and SWIFT wire carries dual-control cryptographic sign-off attached directly to the invoice record. External auditors pulled their sample in 20 minutes.&rdquo;
                  </p>
                </div>
                <div className="mt-6 pt-5 border-t border-slate-200 dark:border-slate-800 flex items-center gap-3">
                  <ResilientImage
                    src={ASSETS.avatarSoren}
                    alt="Astrid Lindholm portrait"
                    className="w-10 h-10 rounded-full object-cover shrink-0"
                  />
                  <div>
                    <div className="text-sm font-semibold text-slate-950 dark:text-white">Astrid Lindholm</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">Group Treasurer, Nordic Grid</div>
                  </div>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* Pricing Architecture */}
        <section id="pricing" aria-labelledby="pricing-heading" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="max-w-xl">
              <p className="text-xs font-medium text-blue-700 dark:text-blue-400 mb-2">
                Transparent Licensing
              </p>
              <h2 id="pricing-heading" className="font-display text-2xl sm:text-4xl font-semibold tracking-tight text-slate-950 dark:text-white text-balance">
                Predictable pricing aligned to entity complexity.
              </h2>
            </div>

            <div role="group" aria-label="Select billing cadence" className="inline-flex items-center p-1 bg-slate-200/70 dark:bg-slate-800 rounded-lg self-start shrink-0">
              <button
                type="button"
                aria-pressed={billingCadence === 'monthly'}
                onClick={() => setBillingCadence('monthly')}
                className={`px-4 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 ${
                  billingCadence === 'monthly'
                    ? 'bg-white dark:bg-slate-950 text-slate-950 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white'
                }`}
              >
                Monthly
              </button>
              <button
                type="button"
                aria-pressed={billingCadence === 'annual'}
                onClick={() => setBillingCadence('annual')}
                className={`px-4 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 ${
                  billingCadence === 'annual'
                    ? 'bg-white dark:bg-slate-950 text-slate-950 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white'
                }`}
              >
                Annual — Save 20%
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {pricingTiers.map((tier) => {
              const price = billingCadence === 'annual' ? tier.annual : tier.monthly;
              return (
                <div
                  key={tier.name}
                  className={`rounded-xl p-6 sm:p-8 flex flex-col justify-between border ${
                    tier.featured
                      ? 'bg-white dark:bg-slate-900 border-blue-700 dark:border-blue-500'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <h3 className="font-display text-lg font-semibold text-slate-950 dark:text-white">
                        {tier.name}
                      </h3>
                      {tier.featured && (
                        <span className="text-xs font-medium text-blue-700 dark:text-blue-400 whitespace-nowrap">
                          Most Deployed
                        </span>
                      )}
                    </div>

                    <div className="flex items-baseline gap-1.5 mb-4">
                      <span className="font-mono tabular-nums text-3xl font-semibold text-slate-950 dark:text-white">
                        ${price.toLocaleString()}
                      </span>
                      <span className="text-sm text-slate-500 dark:text-slate-400">
                        / month{billingCadence === 'annual' ? ' billed annually' : ''}
                      </span>
                    </div>

                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-6">
                      {tier.summary}
                    </p>

                    <ul className="space-y-3 pt-6 border-t border-slate-100 dark:border-slate-800 text-sm text-slate-700 dark:text-slate-300">
                      {tier.limits.map((limit) => (
                        <li key={limit} className="flex items-start gap-2.5">
                          <Check className="w-4 h-4 text-blue-700 dark:text-blue-400 mt-0.5 shrink-0" aria-hidden="true" />
                          <span>{limit}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={() => handlePlanSelect(tier.name)}
                    className={`mt-8 w-full py-2.5 px-4 min-h-[44px] text-sm font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 ${
                      tier.featured
                        ? 'bg-blue-700 hover:bg-blue-800 text-white dark:bg-blue-600 dark:hover:bg-blue-500'
                        : 'bg-slate-100 hover:bg-slate-200 text-slate-900 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-white'
                    }`}
                  >
                    {tier.cta}
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        {/* Lead Capture & Discovery Call */}
        <section id="contact" aria-labelledby="contact-heading" className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
              <div className="lg:col-span-5">
                <p className="text-xs font-medium text-blue-700 dark:text-blue-400 mb-2">
                  Onboarding &amp; Sandbox
                </p>
                <h2 id="contact-heading" className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-950 dark:text-white text-balance mb-4">
                  Schedule a technical treasury walkthrough.
                </h2>
                <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed mb-6">
                  Meet directly with a solutions engineer to map your bank feeds, ERP ledger rules, and dual-control approval matrix—or jump straight into the interactive dashboard.
                </p>
                <button
                  type="button"
                  onClick={onOpenDashboard}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-blue-700 dark:text-blue-400 hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 rounded"
                >
                  Open Live Interactive Dashboard
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              <div className="lg:col-span-7">
                {formSubmitted ? (
                  <div role="status" className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-8">
                    <h3 className="font-display text-xl font-semibold text-slate-950 dark:text-white mb-2">
                      Discovery walkthrough confirmed
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-300 mb-6">
                      We sent calendar availability and sandbox credentials for <span className="font-medium text-slate-900 dark:text-white">{companyName}</span> to <span className="font-mono text-slate-900 dark:text-white">{workEmail}</span> ({selectedPlan}).
                    </p>
                    <div className="flex flex-wrap gap-3">
                      <button
                        type="button"
                        onClick={onOpenDashboard}
                        className="px-4 py-2.5 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
                      >
                        Enter Dashboard Now
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setFormSubmitted(false);
                          setWorkEmail('');
                          setCompanyName('');
                        }}
                        className="px-4 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-700 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                      >
                        Submit Another Request
                      </button>
                    </div>
                  </div>
                ) : (
                  <form
                    onSubmit={handleLeadSubmit}
                    noValidate
                    className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8 space-y-5"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div>
                        <label htmlFor="company-name" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                          Company or Entity Name
                        </label>
                        <input
                          id="company-name"
                          type="text"
                          maxLength={120}
                          value={companyName}
                          onChange={(e) => setCompanyName(e.target.value)}
                          aria-invalid={Boolean(formError && !companyName.trim())}
                          aria-describedby={formError ? 'lead-form-error' : undefined}
                          placeholder="Northstar Freight Inc."
                          className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-700"
                        />
                      </div>
                      <div>
                        <label htmlFor="work-email" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                          Work Email
                        </label>
                        <input
                          id="work-email"
                          type="email"
                          maxLength={254}
                          value={workEmail}
                          onChange={(e) => setWorkEmail(e.target.value)}
                          aria-invalid={Boolean(formError && !isValidWorkEmail(workEmail))}
                          aria-describedby={formError ? 'lead-form-error' : undefined}
                          placeholder="treasury@company.com"
                          className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-700"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="plan-select" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                        Deployment Tier
                      </label>
                      <select
                        id="plan-select"
                        value={selectedPlan}
                        onChange={(e) => setSelectedPlan(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-700"
                      >
                        <option value="For Seed & Series A">For Seed &amp; Series A ($390/mo annual)</option>
                        <option value="For Scaling Finance Teams">For Scaling Finance Teams ($1,030/mo annual)</option>
                        <option value="For Multi-Entity Enterprises">For Multi-Entity Enterprises ($2,320/mo annual)</option>
                      </select>
                    </div>

                    {formError && (
                      <p id="lead-form-error" role="alert" className="text-xs font-medium text-red-600 dark:text-red-400">
                        {formError}
                      </p>
                    )}

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        Zero spam. Direct engineering calendar link sent immediately.
                      </span>
                      <button
                        type="submit"
                        className="px-6 py-2.5 min-h-[44px] text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
                      >
                        Schedule Discovery Call
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-display text-sm font-semibold text-slate-950 dark:text-white">
              Meridian Ledger
            </span>
            <span>&copy; 2026 Meridian Ledger Inc.</span>
            <span>New York · London · Munich</span>
          </div>

          <div className="flex items-center gap-6 text-xs text-slate-600 dark:text-slate-400">
            <a href="#capabilities" className="hover:text-slate-950 dark:hover:text-white">Capabilities</a>
            <a href="#pricing" className="hover:text-slate-950 dark:hover:text-white">Pricing</a>
            <button
              type="button"
              onClick={onOpenDashboard}
              className="hover:text-slate-950 dark:hover:text-white cursor-pointer"
            >
              Dashboard
            </button>
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-700 dark:text-slate-300 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
            >
              {isDark ? <Sun className="w-3.5 h-3.5" aria-hidden="true" /> : <Moon className="w-3.5 h-3.5" aria-hidden="true" />}
              <span>{isDark ? 'Light' : 'Dark'}</span>
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
