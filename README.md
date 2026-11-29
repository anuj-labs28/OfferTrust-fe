# OfferTrust Frontend

Transparent & Verified Recruitment Offer Portal.

**Stack:** React · TypeScript · Vite · Tailwind CSS · TanStack Query · Axios · Recharts

**Backend:** [OfferTrust-be](https://github.com/anuj-labs28/OfferTrust-be) (`dev` branch)

### Live

| | URL |
| :--- | :--- |
| **App** | http://3.90.226.9/ |
| **Login** | http://3.90.226.9/login |
| **API / Swagger** | http://3.90.226.9:8081/swagger-ui/index.html |

---

## Test User Accounts

Use these accounts on `/login`. They are created automatically by the backend seeder when the database is empty.

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** (Platform Super Admin) | `admin@offertrust.io` | `Admin@123` |
| **Coordinator** (Placement Coordinator) | `coordinator@offertrust.io` | `Coord@123` |
| **HR** (Acme Tech Solutions) | `hr@acmetech.com` | `HrPass@123` |
| **Candidate** (User) | `candidate@offertrust.io` | `Cand@123` |

| Extra | Value |
| :--- | :--- |
| Public offer verify code | `OT-2026-DEMO0001` (try on home page `/`, no login) |
| Seeded company | Acme Tech Solutions (verified) |
| Company Admin | Not seeded — create via `/register` |

> Demo passwords are for testing only. Change them on any shared/live server.

---

## How to Run

```bash
npm install
```

Create `.env`:

```env
VITE_API_BASE_URL=http://localhost:8081
```

```bash
npm run dev
```

Open **http://localhost:5173** → go to `/login` → use a test account above.

Production build:

```bash
npm run build
```

Start **OfferTrust-be** first so login and APIs work.

---

## How to Use (Testing Flow)

### 1. Public (no login)

- `/` — verify offer with code `OT-2026-DEMO0001`
- `/transparency` — platform stats
- `/organizations` — verified companies

### 2. Login as Admin

- Email: `admin@offertrust.io` / `Admin@123`
- Lands on `/admin`
- Approve placement coordinators, manage organizations, view analytics, fraud/blacklist

### 3. Login as Coordinator

- Email: `coordinator@offertrust.io` / `Coord@123`
- Lands on `/coordinator`
- Verify companies/HR applications, manage organizations, dashboard

### 4. Login as HR

- Email: `hr@acmetech.com` / `HrPass@123`
- Lands on `/hr`
- Create/manage offer letters, check candidates, verification, fraud reports

### 5. Login as Candidate (User)

- Email: `candidate@offertrust.io` / `Cand@123`
- Lands on `/candidate`
- View offers, complete profile/KYC, consent settings, fraud reports

### 6. Register new users

- `/register` — create Candidate, HR, Company Admin, or Placement Coordinator  
  (new accounts may need approval from Admin / Coordinator)

---

## Product Flow

```text
Admin
  └─ Approves Placement Coordinators

Coordinator
  └─ Verifies Companies
  └─ Approves HR

HR / Company Admin
  └─ Issues verified offer letters to Candidates

Candidate
  └─ Completes profile + documents
  └─ Sees offers & controls privacy/consent

Anyone (public)
  └─ Verifies offer authenticity with offer code
```

**Trust chain:** Admin → Coordinator → Company/HR → Candidate offers → Public verify

---

## Main Routes

| Path | Who |
| :--- | :--- |
| `/`, `/transparency`, `/organizations` | Public |
| `/login`, `/register` | Public |
| `/admin/*` | Admin |
| `/coordinator/*` | Coordinator |
| `/hr/*` | HR |
| `/company-admin/*` | Company Admin |
| `/candidate/*` | Candidate |
