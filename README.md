# Business Meetup 2027 — Full-Stack MERN Registration Portal

Official registration portal and administrative management system for **Business Meetup 2027**, organized by **DYPCOEI Incubation Centre** in association with **Tays4Business** (Dr. D. Y. Patil College of Engineering & Innovation, Varale, Talegaon, Pune).

## Event Summary
- **Event Name:** Business Meetup 2027
- **Tagline:** Connect • Collaborate • Grow
- **Date:** Saturday, 9th January 2027
- **Time:** 9:00 AM – 4:00 PM IST
- **Venue:** Seminar Hall (106), DYPCOEI, Varale, Talegaon, Pune
- **Expected Participants:** 50+ Business Owners, Industry Leaders and Innovators

---

## Technology Stack
- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS v4, Framer Motion, React Router DOM, React Hook Form, Zod, `libphonenumber-js`, Axios, Recharts, Lucide React
- **Backend:** Node.js, Express.js, MongoDB Atlas, Mongoose, JWT (HTTP-only cookies + CSRF protection), `bcrypt`, Helmet, CORS, Express Rate Limit, Nodemailer, ExcelJS
- **Testing & Quality:** Vitest, Supertest, `mongodb-memory-server`, Testing Library, Playwright, ESLint, Prettier

---

## Project Structure

```text
business-meetup-2027/
├── client/
│   ├── public/
│   ├── src/
│   │   ├── admin/                # Admin login, dashboard, registrations, analytics, settings
│   │   ├── assets/
│   │   │   ├── images/           # Official Business Meetup 2027 invitation artwork
│   │   │   └── logos/            # 3 uploaded institutional logos
│   │   ├── components/
│   │   │   ├── admin/            # Participant detail/edit modal
│   │   │   ├── common/           # PrivacyPolicyModal, SearchableSelect
│   │   │   ├── home/             # EventCountdown (IST)
│   │   │   ├── layout/           # InstitutionalHeader, Navbar, Footer
│   │   │   └── registration/     # RegistrationConfirmation
│   │   ├── hooks/                # useAdminAuth, useEventInfo
│   │   ├── layouts/              # PublicLayout, AdminLayout
│   │   ├── pages/                # HomePage, RegistrationPage
│   │   ├── schemas/              # Zod registration form validation
│   │   ├── services/             # Axios API client & typed methods
│   │   ├── styles/               # Tailwind v4 & coded institutional header CSS
│   │   ├── tests/                # Frontend unit tests
│   │   └── utils/                # Constants (36 states/UTs, 31 categories), countdown, formatters
│   ├── .env.example
│   ├── package.json
│   └── vite.config.ts
├── server/
│   ├── config/                   # Constants, env loader/validator, MongoDB connection
│   ├── controllers/              # Public, admin auth, analytics, registrations, settings
│   ├── middleware/               # Auth/CSRF, input sanitizer, rate limiters, error handler
│   ├── models/                   # Registration, Admin, EventSettings, Counter, AuditLog
│   ├── routes/                   # Public & Admin REST API routes
│   ├── scripts/                  # Idempotent admin seed script
│   ├── services/                 # Audit logs, Nodemailer email, Excel/CSV export, event settings
│   ├── tests/                    # Vitest + Supertest + mongodb-memory-server integration tests
│   ├── utils/                    # Normalizers, formula sanitizer, AppError
│   ├── validators/               # Zod request validators
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── tests/e2e/                    # Playwright E2E test & screenshot generator
├── docs/                         # Development references (outside public frontend assets)
├── screenshots/                  # Verified desktop, mobile, and admin screenshots
├── package.json                  # Unified root scripts
├── .gitignore
├── README.md
├── SETUP_GUIDE.md
├── DEPLOYMENT_GUIDE.md
└── AGENTS.md
```

---

## Quick Start

For complete step-by-step instructions (including MongoDB Atlas setup, Windows PowerShell and macOS/Linux commands, and troubleshooting), read **[SETUP_GUIDE.md](./SETUP_GUIDE.md)**.

```bash
# 1. Install all dependencies (root, server, client)
npm install
npm run setup

# 2. Configure environment files
cp server/.env.example server/.env
cp client/.env.example client/.env
# Edit server/.env to add MONGODB_URI, JWT_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD

# 3. Initialize administrator account
npm run seed:admin

# 4. Run frontend and backend concurrently
npm run dev
```

### Local Application URLs
- **Homepage:** http://localhost:5173
- **Registration Page:** http://localhost:5173/registration
- **Admin Login:** http://localhost:5173/admin
- **Admin Dashboard:** http://localhost:5173/admin/dashboard
- **Backend Health Check:** http://localhost:5000/api/health

### Available Root Commands
| Command | Purpose |
| --- | --- |
| `npm install` | Install root development tooling (`concurrently`, `playwright`, `prettier`) |
| `npm run setup` | Install root, `server`, and `client` dependencies |
| `npm run seed:admin` | Safely initialize the admin account from `server/.env` |
| `npm run dev` | Start Express API (`:5000`) and Vite React app (`:5173`) concurrently |
| `npm run build` | Type-check and build the production React bundle (`client/dist`) |
| `npm run start` | Start the production Express server (`server/server.js`) |
| `npm run test` | Run backend API integration tests and frontend unit tests |
| `npm run test:e2e` | Run Playwright full-browser E2E tests and regenerate screenshots |
| `npm run lint` | Run ESLint across both `server` and `client` |

---

## Key Features
- **Exact Coded Institutional Header:** Recreated purely in HTML, CSS gradients, decorative waves, and the 3 uploaded transparent logos (`InstitutionalHeader.tsx`), without rendering the reference image.
- **Public Registration Portal:** 11 structured participant/business fields, searchable Indian States & Union Territories (28 + 8) and 31 Business Categories (with `"Other"` custom input), WhatsApp auto-sync, Zod + `libphonenumber-js` validation, privacy & optional marketing consent, atomic `BM2027-0001` ID generation, duplicate prevention, and printable PDF confirmation view.
- **Optional Email Confirmation:** Nodemailer HTML confirmation emails sent when SMTP credentials are configured; registrations always succeed safely even when SMTP is omitted.
- **Secure Admin Suite (`/admin`):** Hidden from public navigation, protected by HTTP-only JWT cookies, `bcrypt` hashing, CSRF tokens, rate limiting, and audit logging.
- **Management, Attendance & Exports:** Live MongoDB dashboard KPIs, Recharts analytics, search/filtering/sorting/pagination, inline editing & internal notes, event-day attendance check-in, consent withdrawal tracking, and formula-injection-safe Excel (`.xlsx`) & CSV exports.
- **Dynamic Event Settings:** Update event schedule, venue, capacity, announcement banner, organizer contact info, or open/close registrations immediately across the public portal.

---

## Production Deployment
Refer to **[DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md)** for step-by-step production deployment instructions (same-origin Express hosting as well as Vercel/Netlify + Render/Railway + MongoDB Atlas).
