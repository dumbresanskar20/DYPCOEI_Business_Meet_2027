# Production Deployment Guide — Business Meetup 2027

This guide explains how to deploy the **Business Meetup 2027** portal securely to production.

> **Important Pre-Launch Checklist:**
> - Review and approve the **Privacy Policy & Data Protection Notice** (`client/src/components/common/PrivacyPolicyModal.tsx`) with institutional stakeholders before going live.
> - Delete any synthetic test registrations from MongoDB Atlas before opening public registrations.

---

## Recommended Option A: Same-Origin Deployment (Simplest & Most Secure)

Serving the compiled React SPA (`client/dist`) directly from the Express backend under a single domain is strongly recommended because:
- Admin JWT `HttpOnly` cookies remain first-party **same-origin** cookies (no third-party cookie blocking in Safari/Chrome/iOS).
- CORS configuration stays minimal.
- Single TLS certificate and single domain to manage.

### Deploying Same-Origin on Render or Railway

1. **Database (MongoDB Atlas):**
   - Create a dedicated production database user with least-privilege access to `business_meetup_2027`.
   - Restrict MongoDB Atlas **Network Access** to your Render/Railway service's outbound IP ranges (avoid leaving `0.0.0.0/0` open unless unavoidable, and enable strong SCRAM credentials + TLS).
   - Enable **Continuous Backups** or automated Atlas snapshots on your cluster.

2. **Build & Start Commands:**
   - **Build Command:** `npm run setup && npm run build`
   - **Start Command:** `npm run start`

3. **Production Environment Variables (on Render / Railway):**
   ```env
   NODE_ENV=production
   PORT=5000
   SERVE_CLIENT=true
   MONGODB_URI=mongodb+srv://<user>:<encoded_pass>@<cluster>.mongodb.net/business_meetup_2027?retryWrites=true&w=majority
   JWT_SECRET=<128-char-crypto-random-hex>
   JWT_EXPIRES_IN=8h
   CLIENT_URL=https://meetup.yourdomain.com
   ADMIN_EMAIL=admin@yourdomain.com
   ADMIN_PASSWORD=<strong-unique-password>
   SMTP_HOST=<smtp-host>
   SMTP_PORT=587
   SMTP_USER=<smtp-user>
   SMTP_PASS=<smtp-pass>
   EMAIL_FROM="DYPCOEI Incubation Centre <noreply@yourdomain.com>"
   ORGANIZER_EMAIL=<official-organizer-email>
   ORGANIZER_PHONE=<official-organizer-phone>
   DATA_RETENTION_DAYS=365
   ```
   *(For the client build step when using same-origin serving, set `VITE_API_URL=/api` in the build environment or `client/.env` before `npm run build`.)*

4. **Initialize Production Admin:**
   - Run `npm run seed:admin` once via the platform's one-off shell/console after environment variables are set, then remove `ADMIN_PASSWORD` from the runtime environment if desired (keeping `hashedPassword` safely in MongoDB).

---

## Option B: Split Deployment (Vercel / Netlify + Render / Railway + MongoDB Atlas)

If you host the frontend separately on **Vercel** or **Netlify** and the backend on **Render** or **Railway**:

### 1. Backend (Render or Railway)
- Root directory: project root or `server/`
- Build command: `npm --prefix server install`
- Start command: `npm --prefix server start`
- Set `SERVE_CLIENT=false`
- Set `CLIENT_URL=https://your-frontend-domain.com` (must match the exact HTTPS URL of your Vercel/Netlify site)
- Note on Cross-Origin Cookies:
  - When frontend (`app.yourdomain.com`) and backend (`api.yourdomain.com`) share the same apex domain (`yourdomain.com`), configure a custom domain on both!
  - If they are on completely different domains (e.g., `.vercel.app` and `.onrender.com`), modern browsers restrict `SameSite=Lax` cookies across sites; prefer **same-origin (Option A)** or share a parent custom domain (`bm2027.yourdomain.com` + `api.bm2027.yourdomain.com`) with `SameSite=None; Secure` if cross-subdomain cookies are required.

### 2. Frontend (Vercel or Netlify)
- Root directory: `client`
- Build command: `npm run build`
- Output directory: `dist`
- Environment variable: `VITE_API_URL=https://api.yourdomain.com/api`
- **SPA Routing Configuration:**
  - **Vercel (`client/vercel.json`):**
    ```json
    {
      "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
    }
    ```
  - **Netlify (`client/public/_redirects`):**
    ```text
    /*  /index.html  200
    ```

---

## HTTPS, Security, Monitoring & Backups

- **HTTPS:** Always enforce HTTPS in production. Render, Railway, Vercel, and Netlify issue free automatic TLS certificates. Because Express sets `app.set('trust proxy', 1)`, `Secure` cookies and rate-limiting client IPs work accurately behind reverse proxies.
- **Custom Domain Setup:** Point your DNS `CNAME` or `A` record to your host, enable HTTPS enforcement, and update `CLIENT_URL` in backend environment variables.
- **Database Backups:** Enable scheduled snapshots in MongoDB Atlas and periodically export backups from `/admin/registrations` (`.xlsx` / `.csv`).
- **Monitoring & Error Logging:**
  - Monitor `GET /api/health` using an uptime monitor (expects `200 OK` and `{"database":"connected"}`).
  - Review platform runtime logs (Render/Railway logs) and MongoDB `auditLogs` collection for administrative activity and error tracking. Credentials, passwords, JWTs, and SMTP secrets are never written to logs.
