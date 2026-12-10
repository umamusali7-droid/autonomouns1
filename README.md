# Meridian Ledger

Institutional treasury and cash-flow operations platform combining a responsive marketing landing page with an interactive multi-entity operations dashboard built with React 19, TypeScript, Vite 8, and Tailwind CSS v4.

## Key Features

- **Responsive Marketing Landing Page**: 3-zone top navigation bar, editorial hero with 4-column quantitative proof strip, asymmetric Bento capabilities grid with interactive payment rail preview (`Fedwire`, `SEPA`, `ACH`), attributable customer outcomes, monthly/annual pricing switcher, and validated discovery call lead capture.
- **Main Treasury Dashboard**:
  - **Overview**: Consolidated USD-equivalent cash metrics, interactive multi-timeframe (`7D`, `30D`, `90D`, `YTD`) cash-flow chart, multi-currency bank vaults, and recent ledger entries.
  - **Transactions**: Searchable, filterable, sortable general ledger with skeleton loading states, empty-state reset, keyboard-accessible row inspection drawer, and CSV export.
  - **Treasury Sweeps**: Enable/disable overnight liquidity sweep rules and add custom buffer thresholds.
  - **Approvals**: Dual-control wire release queue for disbursements exceeding `$50,000.00`.
  - **Team & Access**: Entity-scoped user permissions table and validated corporate member invitations.
- **Light & Dark Theme**: Full Tailwind v4 `@custom-variant dark` dual-theme support persisted in `localStorage`.

## Security & Accessibility

- **Input & Storage Hardening (`src/utils/security.ts`)**:
  - Runtime schema validation and prototype-pollution key stripping for all `localStorage` reads.
  - Spreadsheet formula injection protection (`CWE-1236`) on CSV exports.
  - Strict text sanitization, length bounds, and email validation on all forms.
  - Explicit `preview.allowedHosts` allowlist in `vite.config.ts` (`.onrender.com`, `.run.app`, `localhost`, `127.0.0.1`).
- **WCAG 2.1 AA Accessibility**:
  - Skip-to-main-content links, semantic landmarks, proper heading hierarchy, `Escape` key dismissal on modals/drawers, keyboard-navigable ledger rows and chart bars, `aria-current="page"`, `aria-pressed`, and `aria-invalid` / `aria-describedby` form feedback.

## Project Structure

```text
src/
├── components/
│   ├── dashboard/
│   │   ├── ApprovalsSection.tsx
│   │   ├── OverviewSection.tsx
│   │   ├── StatusBadge.tsx
│   │   ├── SweepsSection.tsx
│   │   ├── TeamSection.tsx
│   │   └── TransactionsSection.tsx
│   ├── CashFlowChart.tsx
│   ├── DashboardLayout.tsx
│   ├── LandingPage.tsx
│   ├── ResilientImage.tsx
│   ├── TransactionDrawer.tsx
│   └── TransferModal.tsx
├── data/treasuryData.ts
├── hooks/useTreasuryState.ts
├── utils/
│   ├── formatters.ts
│   └── security.ts
├── __tests__/
│   ├── DashboardLayout.test.tsx
│   ├── LandingPage.test.tsx
│   └── formattersAndSecurity.test.ts
├── App.tsx
└── index.css
```

## Scripts

```bash
npm install          # Install dependencies
npm run dev          # Start local dev server on port 3000
npm run lint         # Strict TypeScript type-check (tsc --noEmit)
npm test             # Run Vitest + React Testing Library test suite
npm run build        # Build production bundle into dist/
```

## Deploying to Render

- **Static Site (Recommended)**:
  - **Build Command**: `npm install && npm run build`
  - **Publish Directory**: `dist`
- **Web Service**:
  - **Build Command**: `npm install && npm run build`
  - **Start Command**: `npm run preview -- --host 0.0.0.0 --port $PORT`
