# AGENTS.md — Business Meetup 2027 Project Guide

## Project Overview
Full-stack MERN registration portal for **Business Meetup 2027** organized by **DYPCOEI Incubation Centre** in association with **Tays4Business**.

## Key Architecture Rules
- **Institutional Header (`client/src/components/layout/InstitutionalHeader.tsx`)**:
  - Coded exclusively with React, semantic HTML, Tailwind CSS, custom CSS gradients/shapes, and the 3 individual transparent logo PNGs in `client/src/assets/logos/`.
  - Never render `docs/references/website-header-reference.jpg` in the frontend build or public assets.
  - Keep all 3 logos visible without overlapping or horizontal overflow down to 360px mobile width.
- **Public Routes**: Only `/` and `/registration` exist publicly. Do NOT add public links to `/admin`.
- **Registration Form (`client/src/pages/RegistrationPage.tsx`)**:
  - Must retain exactly 11 participant information fields plus the 2 consent checkboxes.
  - Phone numbers are validated and normalized to E.164 via `libphonenumber-js`.
  - `"Other"` category reveals a conditional input whose value is stored in `businessCategory`.
- **Database (`server/models/`)**:
  - MongoDB Atlas (`business_meetup_2027`) with collections: `registrations`, `admins`, `eventSettings`, `counters`, `auditLogs`.
  - Sequential IDs (`BM2027-0001`, etc.) are allocated atomically via `Counter.getNextRegistrationId()`.
- **Security**:
  - Admin JWTs live in HTTP-only cookies (`bm2027_admin_token`), paired with in-memory HMAC-signed `X-CSRF-Token` validation on state-changing admin routes.
  - Never store JWTs in `localStorage` or log secrets/credentials.
  - Always neutralize spreadsheet formula injection (`=`, `+`, `-`, `@`, `\t`, `\r`) in Excel and CSV exports.

## Common Commands
- `npm run setup` — Install root, server, and client dependencies
- `npm run seed:admin` — Idempotently create initial admin user from `server/.env`
- `npm run dev` — Run backend + frontend concurrently
- `npm run build` — Type-check and build production frontend (`client/dist`)
- `npm run start` — Start production Express server
- `npm run test` — Run server and client Vitest suites
- `npm run test:e2e` — Run Playwright end-to-end tests + capture screenshots
- `npm run lint` — Lint server and client codebases
