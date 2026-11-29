# OfferTrust Frontend (`OfferTrust-fe`)

Transparent & Verified Recruitment Offer Portal built with **React + TypeScript + Vite + Tailwind CSS + TanStack Query + Axios + Recharts**.

## Setup & Run

1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure environment (`.env`):
   ```env
   VITE_API_BASE_URL=http://localhost:8081
   ```
3. Start development server:
   ```bash
   npm run dev
   ```
   App runs at `http://localhost:5173`.
4. Production build:
   ```bash
   npm run build
   ```

## Seeded Demo Credentials

These accounts are seeded by `OfferTrust-be` (`DataSeeder.java`) on startup when the database is empty. They are also available as one-click **Quick-Fill Demo Accounts** on `/login`:

| Role | Email | Password |
| :--- | :--- | :--- |
| **Platform Super Admin (`PLATFORM_ADMIN`)** | `admin@offertrust.io` | `Admin@123` |
| **Placement Coordinator (`PLACEMENT_COORDINATOR`)** | `coordinator@offertrust.io` | `Coord@123` |
| **HR — Acme Tech Solutions (`HR`)** | `hr@acmetech.com` | `HrPass@123` |
| **Candidate (`CANDIDATE`)** | `candidate@offertrust.io` | `Cand@123` |

- **Seeded Verified Offer Code:** `OT-2026-DEMO0001` (testable on `/` without login)
- **Company Admin (`COMPANY_ADMIN`):** Can be registered via `/register` using Organization `Acme Tech Solutions` (`ID #1`).
