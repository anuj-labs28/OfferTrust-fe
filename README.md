# OfferTrust Frontend (`OfferTrust-fe`)

Transparent & Verified Recruitment Offer Portal — React + TypeScript + Vite + Tailwind CSS + TanStack Query + Axios + Recharts.

Live demo (when deployed): frontend on the same host as the API (e.g. `http://<EC2-IP>/`).

## Setup & Run

1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure environment (`.env`):
   ```env
   VITE_API_BASE_URL=http://localhost:8081
   ```
   Point this at your running `OfferTrust-be` API (default port `8081`).
3. Start development server:
   ```bash
   npm run dev
   ```
   App runs at `http://localhost:5173`.
4. Production build:
   ```bash
   npm run build
   ```

Backend must be running first. See [`OfferTrust-be`](https://github.com/anuj-labs28/OfferTrust-be) for API setup. Demo users are seeded by the backend on first startup when the database is empty.

## Reference User Accounts

Seeded by `OfferTrust-be` (`DataSeeder`) when the DB has no users. Use these on `/login`:

| Role | Email | Password | Home path |
| :--- | :--- | :--- | :--- |
| Platform Super Admin (`PLATFORM_ADMIN`) | `admin@offertrust.io` | `Admin@123` | `/admin` |
| Placement Coordinator (`PLACEMENT_COORDINATOR`) | `coordinator@offertrust.io` | `Coord@123` | `/coordinator` |
| HR — Acme Tech Solutions (`HR`) | `hr@acmetech.com` | `HrPass@123` | `/hr` |
| Candidate (`CANDIDATE`) | `candidate@offertrust.io` | `Cand@123` | `/candidate` |

Also seeded:

- **Organization:** Acme Tech Solutions (verified)
- **Offer code (public verify):** `OT-2026-DEMO0001` — try on `/` without login
- **Company Admin (`COMPANY_ADMIN`):** not seeded; register via `/register` and link to Acme Tech Solutions

> Change these passwords in any shared/live environment. They are intended for local/demo use only.

## How to Use the Project

### Public (no login)

1. Open `/` — verify an offer by code (try `OT-2026-DEMO0001`).
2. `/transparency` — platform transparency stats.
3. `/organizations` — list of verified organizations.

### Auth

1. `/login` — sign in with a reference account above.
2. `/register` — create Candidate, HR, Company Admin, or Placement Coordinator accounts (subject to approval flows below).

### By role (after login)

| Role | What to do |
| :--- | :--- |
| **Candidate** | View offers, complete self-verification / KYC docs, manage profile & consent, report fraud. |
| **HR** | Issue / manage offer letters, check candidate offer counts (with consent), verify candidates, report fraud. |
| **Company Admin** | Manage HR users for the org, same offer & candidate tools as HR. |
| **Placement Coordinator** | Review company/HR verification requests, manage organizations, view analytics dashboard. |
| **Platform Admin** | Approve placement coordinators, manage organizations, analytics, fraud & blacklist. |

## End-to-End Flow

```text
1. Platform Admin
   └─ Approves Placement Coordinators

2. Placement Coordinator
   └─ Verifies Companies / Organizations
   └─ Approves HR (and related company applications)

3. Company Admin / HR
   └─ Uploads / issues verified offer letters to Candidates
   └─ (Optional) Checks how many active offers a candidate has — if candidate allowed consent

4. Candidate
   └─ Completes profile + document self-verification
   └─ Sees offers; controls privacy (HR offer-count check, compensation sharing)
   └─ Can verify offer authenticity publicly via offer code

5. Anyone (public)
   └─ Enters offer code on landing page → authenticity / status without login

6. Fraud path (any privileged role + candidate)
   └─ Report → review → blacklist / appeal
```

Verification trust chain (high level):

**Platform Admin → Placement Coordinator → Company / HR → Candidate offers**

## Main Routes

| Path | Access |
| :--- | :--- |
| `/`, `/transparency`, `/organizations` | Public |
| `/login`, `/register` | Public |
| `/candidate/*` | `CANDIDATE` |
| `/hr/*` | `HR` |
| `/company-admin/*` | `COMPANY_ADMIN` |
| `/coordinator/*` | `PLACEMENT_COORDINATOR` |
| `/admin/*` | `PLATFORM_ADMIN` |

## Related Repo

- Backend API: https://github.com/anuj-labs28/OfferTrust-be (`dev` branch)
