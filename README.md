# OfferTrust — Transparent & Verified Recruitment Offer Portal (Frontend)

OfferTrust eliminates fake job offers, offer-letter tampering, and opaque hiring practices through cryptographic SHA-256 verification, a 4-tier stakeholder KYC chain, consent-gated candidate privacy, and automated duplicate/fraud detection.

## Table of Contents

- [Problem Statement Alignment](#problem-statement-alignment)
- [System Architecture](#system-architecture)
- [4-Tier Verification & Offer Trust Flow](#4-tier-verification--offer-trust-flow)
- [Tech Stack & Engineering Standards](#tech-stack--engineering-standards)
- [Setup & Commands](#setup--commands)
- [Seeded Demo Credentials](#seeded-demo-credentials)

## Problem Statement Alignment

- **Offer Authenticity & Tamper Detection**: Public verification of unique Offer Codes (`OT-2026-...`) displaying verified employer, CTC breakdown, SHA-256 hash, duplicate/suspicious flags, and fraud risk score (`0–100`).
- **4-Tier Role-Based KYC & Authorization Chain**:
  1. **Tier 1 (`PLATFORM_ADMIN`)** verifies **Placement Coordinators** (`/admin/coordinators`).
  2. **Tier 2 (`PLACEMENT_COORDINATOR`)** verifies **Company Admins & HRs** (`/coordinator/company-hr`).
  3. **Tier 3 (`COMPANY_ADMIN`)** authorizes own company **HRs** with granular `canSearchCandidates` and `canUploadOfferLetters` permissions (`/company-admin`).
  4. **Tier 4 (`HR` / `COMPANY_ADMIN`)** verifies **Candidates** (`/hr/candidates`) with dynamic `FRESHER` / `EXPERIENCED` checklists.
- **Manual-First OCR Inspection**: Side-by-side OCR extracted fields, raw text, and automated risk flags (`ocrMismatchFlag`, `duplicateFlag`, `suspiciousFlag`) — OCR assists reviewers and never auto-approves.
- **Consent-Gated Privacy**: Candidates control per-organization visibility (`canViewOfferCount`, `canViewCompensation`, optional `expiresAt`) before HRs can query offer status.
- **Zero-PII Public Transparency**: Anonymized Min / Avg / Max compensation benchmarks and verified employer directory.
- **Fraud Reporting, Blacklist & Appeals**: End-to-end reporting, admin investigation, blacklisting, and appeal resolution.

## System Architecture

```mermaid
flowchart LR
  User["Users (Public / 5 Roles)"] --> Router["React Router + ProtectedRoute (RBAC)"]
  Router --> Lazy["Lazy-Loaded Feature Portals"]
  Lazy --> Query["TanStack Query Cache"]
  Query --> Axios["Axios Client (JWT Refresh + 429 Retry-After)"]
  Axios --> Backend["Spring Boot REST API (:8081)"]
  Backend --> OCR["OCR + SHA-256 Duplicacy Engine"]
  Backend --> DB["MySQL (offertrustDB)"]
```

## 4-Tier Verification & Offer Trust Flow

```mermaid
flowchart TD
  Admin["Tier 1: Platform Super Admin"] -->|Verifies Docs & Approves| Coord["Tier 2: Placement Coordinator"]
  Coord -->|Verifies KYC & Approves| CompAdmin["Tier 3: Company Admin"]
  CompAdmin -->|Authorizes Search & Offer Issuance| HR["Tier 4: Authorized HR"]
  HR -->|Verifies Candidate KYC & Issues Offer| Cand["Candidate"]
  Cand -->|Uploads / Accepts Offer| Engine["SHA-256 & Fraud Risk Engine"]
  HR -->|Issues Official Offer| Engine
  Engine -->|Zero-PII Benchmarks & Offer Code| Public["Public Transparency & Verification"]
```

## Tech Stack & Engineering Standards

- **Core**: React 18, TypeScript (strict mode + `noUnusedLocals`), Vite 5, Tailwind CSS (Light & Dark themes)
- **State & Networking**: TanStack Query, Axios with automatic `401` JWT refresh queue and `429 Retry-After` rate-limit alerts
- **Performance**: Route-based code splitting (`React.lazy` + `Suspense`) and Vite `manualChunks` vendor splitting
- **Accessibility (WCAG 2.1)**: Skip-to-content link, `role="dialog"` + `aria-modal` + `Escape` handling, `aria-live="polite"` notifications, `<th scope="col">`, `htmlFor` form bindings, and `focus-visible` keyboard rings
- **Security**: RBAC `ProtectedRoute`, security headers in `vercel.json` (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`)
- **Quality & Testing**: ESLint + Vitest + React Testing Library

## Setup & Commands

```bash
npm install
npm run dev      # Start dev server at http://localhost:5173
npm test         # Run Vitest unit & component test suite
npm run lint     # Run ESLint + TypeScript checks
npm run build    # TypeScript check + optimized production build
```

Configure `.env` for local backend:
```env
VITE_API_BASE_URL=http://localhost:8081
```

## Seeded Demo Credentials

| Role | Email | Password |
| :--- | :--- | :--- |
| **Platform Super Admin (`PLATFORM_ADMIN`)** | `admin@offertrust.io` | `Admin@123` |
| **Placement Coordinator (`PLACEMENT_COORDINATOR`)** | `coordinator@offertrust.io` | `Coord@123` |
| **HR — Acme Tech Solutions (`HR`)** | `hr@acmetech.com` | `HrPass@123` |
| **Candidate (`CANDIDATE`)** | `candidate@offertrust.io` | `Cand@123` |

- **Seeded Verified Offer Code:** `OT-2026-DEMO0001` (testable on `/` without login)
- **Company Admin (`COMPANY_ADMIN`):** Register a new company directly via `/register` (created in `PENDING` KYC status until approved by a Placement Coordinator or Platform Admin), then authorize your HRs in `/company-admin`.
- **Dynamic Profile (`GET/PUT /api/v1/auth/me`):** Every authenticated role can view and update their profile in `/hr/profile`, `/company-admin/profile`, `/coordinator/profile`, `/admin/profile`, or `/candidate/profile`.
