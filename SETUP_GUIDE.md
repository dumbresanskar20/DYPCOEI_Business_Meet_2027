# Setup Guide — Business Meetup 2027 Registration Portal

This beginner-friendly guide walks through everything needed to extract, configure, initialize, and run the **Business Meetup 2027** MERN Stack registration portal on your computer.

---

## 1. Required Software

Install the following tools before starting:

1. **Node.js (LTS — v18 or newer, recommended v20/v22+ LTS):**
   - Download from [https://nodejs.org](https://nodejs.org).
   - Installing Node.js automatically installs **npm** (Node Package Manager).
   - Verify in a terminal:
     ```powershell
     node -v
     npm -v
     ```
2. **Visual Studio Code (VS Code):**
   - Download from [https://code.visualstudio.com](https://code.visualstudio.com).
3. **MongoDB Atlas Account (Free M0 Tier supported):**
   - Create an account at [https://www.mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas).
4. **MongoDB Compass (Optional GUI tool):**
   - Useful for browsing collections visually: [https://www.mongodb.com/products/tools/compass](https://www.mongodb.com/products/tools/compass).

> **Windows PowerShell Note:** If Windows blocks running `npm` directly because of script execution policy (`npm.ps1 cannot be loaded`), either use `npm.cmd` (for example `npm.cmd run dev`) or open **Command Prompt (cmd)** / run `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` in PowerShell.

---

## 2. Project Extraction

1. Download **`business-meetup-2027.zip`**.
2. Right-click **`business-meetup-2027.zip`** and extract it to a convenient folder (e.g., `Desktop\business-meetup-2027`), or on macOS/Linux run `unzip business-meetup-2027.zip -d business-meetup-2027`.
3. Open the extracted project folder (`business-meetup-2027`).
4. Open the folder in **Visual Studio Code** (`File -> Open Folder...`).
5. Open the VS Code integrated terminal (`Ctrl + ~` on Windows/Linux or `Cmd + ~` on macOS).

---

## 3. Dependency Installation

Run the unified root setup commands from the project root folder:

```bash
npm install
npm run setup
```

`npm run setup` installs dependencies for:
- Root tooling (`concurrently`, `playwright`, `prettier`)
- Backend (`server/`)
- Frontend (`client/`)

If you ever need to install them separately:

```bash
npm install
npm --prefix server install
npm --prefix client install
```

---

## 4. MongoDB Atlas Setup (Step-by-Step)

1. Sign in to your **MongoDB Atlas** account.
2. Create a **New Project** (for example, `Business-Meetup-2027`).
3. Click **Build a Database** (Create Cluster) and select your preferred tier (M0 Free Tier works well for setup and testing) and cloud region (e.g., Mumbai `ap-south-1`).
4. Go to **Database Access** (under Security) and click **Add New Database User**.
5. Enter a username and a strong password, and assign **Read and write to any database** (or scoped read/write to `business_meetup_2027`).
6. Go to **Network Access** (under Security) and click **Add IP Address**.
7. Click **Add Current IP Address** so only your current machine can connect.
   - **Security Best Practice:** Do **not** configure unrestricted network access (`0.0.0.0/0`) as your default setting in production. Restrict access to your local development IP or your backend hosting provider's outbound IPs.
8. Return to **Database** -> **Clusters** and click **Connect**.
9. Select **Drivers**.
10. Select **Node.js** as your driver.
11. Copy the displayed MongoDB connection string (SRV URI starting with `mongodb+srv://...`).
12. Replace `<username>` and `<password>` placeholders with your database user's credentials.
    - **Special Characters in Password:** If your password contains `@`, `:`, `/`, `?`, `#`, `&`, or `%`, you must URL-encode it first! You can encode it in Node.js:
      ```bash
      node -e "console.log(encodeURIComponent('Your@Pass#Word'))"
      ```
13. Set the database name in the connection string path to **`business_meetup_2027`**, for example:
    ```text
    mongodb+srv://dbuser:encodedpass@cluster0.xxxxx.mongodb.net/business_meetup_2027?retryWrites=true&w=majority
    ```
14. Paste the full string as `MONGODB_URI=` inside `server/.env`.
15. When you run `npm run seed:admin` or `npm run dev` in the steps below, check the terminal output for `Database connected: business_meetup_2027` to verify the backend connects successfully.

---

## 5. Environment Configuration

Copy the `.env.example` template files to actual `.env` files (never commit `.env` files to Git):

**Windows PowerShell:**
```powershell
Copy-Item server\.env.example server\.env
Copy-Item client\.env.example client\.env
```

**macOS / Linux:**
```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

### Generate a Secure JWT Secret

Run this command to generate a cryptographically strong 64-byte hex secret:

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

Paste the generated output into `JWT_SECRET=` inside `server/.env`.

### Backend Environment Variables (`server/.env`)

| Variable | Required | Description & Where to Obtain |
| --- | --- | --- |
| `PORT` | Yes (default `5000`) | Port on which the Express REST API listens |
| `NODE_ENV` | Yes | Set `development` locally, `production` when deployed |
| `MONGODB_URI` | Yes | MongoDB Atlas connection string with database name `business_meetup_2027` |
| `JWT_SECRET` | Yes | Random 128-char hex secret generated using the Node crypto command above |
| `JWT_EXPIRES_IN` | Yes (default `8h`) | Admin JWT session duration (e.g., `8h`, `1d`) |
| `ADMIN_EMAIL` | For `seed:admin` | Official administrator login email |
| `ADMIN_PASSWORD` | For `seed:admin` | Strong administrator password (minimum 8 characters) |
| `CLIENT_URL` | Yes | Frontend URL allowed by CORS (locally `http://localhost:5173`) |
| `SMTP_HOST` | Optional | SMTP server hostname (e.g., `smtp.gmail.com` or institutional SMTP) |
| `SMTP_PORT` | Optional | SMTP port (`587` for STARTTLS, `465` for SSL) |
| `SMTP_USER` | Optional | SMTP login username / email |
| `SMTP_PASS` | Optional | SMTP password or app-specific password |
| `EMAIL_FROM` | Optional | Sender header (e.g., `"DYPCOEI Incubation Centre <noreply@yourdomain>"`) |
| `ORGANIZER_EMAIL` | Optional | Public organizer contact email displayed on footer & emails |
| `ORGANIZER_PHONE` | Optional | Public organizer contact phone number |
| `DATA_RETENTION_DAYS` | Optional (`365`) | Configurable retention policy value (30–3650 days) |
| `SERVE_CLIENT` | Optional (`false`) | Set `true` in same-origin production to serve `client/dist` from Express |

### Frontend Environment Variables (`client/.env`)

| Variable | Required | Description |
| --- | --- | --- |
| `VITE_API_URL` | Yes | Backend API base URL (`http://localhost:5000/api` locally; `/api` for same-origin prod) |

---

## 6. Admin Initialization

Once `MONGODB_URI`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` are saved in `server/.env`, initialize your admin account:

```bash
npm run seed:admin
```

- Expected output:
  `Administrator account initialized successfully for <your-admin-email>.`
  `Event settings verified.`
- This script is safe to run multiple times — if the account already exists, it skips creation without duplicating users or silently overwriting your existing password.

---

## 7. Running the Application

Start both the Express backend and the Vite React frontend from the project root:

```bash
npm run dev
```

### Local URLs

- **Homepage:** http://localhost:5173
- **Registration Page:** http://localhost:5173/registration
- **Admin Login:** http://localhost:5173/admin
- **Admin Dashboard:** http://localhost:5173/admin/dashboard
- **Backend Health Endpoint:** http://localhost:5000/api/health

*(Note: There is intentionally no Admin Login link on the public website. Enter `/admin` directly in the browser address bar.)*

---

## 8. Database Verification (End-to-End Check)

1. Open http://localhost:5173/registration and submit a **synthetic** test registration (for example `Test Entrepreneur`, `test.participant@example.com`).
2. Note the generated Registration ID on the confirmation screen (e.g., `BM2027-0001`).
3. Log in to **MongoDB Atlas** (or MongoDB Compass) and click **Browse Collections**.
4. Open database **`business_meetup_2027`** -> collection **`registrations`**.
5. Confirm the document exists with the matching `registrationId` (`BM2027-0001`), normalized phone/email, and consent metadata.
6. Visit http://localhost:5173/admin and sign in using your `ADMIN_EMAIL` and `ADMIN_PASSWORD`.
7. Verify on `/admin/dashboard` and `/admin/registrations` that the test participant appears with live MongoDB counts.
8. Click **Export All Excel** and **Export All CSV** on `/admin/registrations` to confirm downloadable spreadsheets work.
9. Before sharing or deploying to production, delete all synthetic test registrations using the Delete button in `/admin/registrations` (and reset the `counters` collection if you want real participants to start from `BM2027-0001`).

---

## 9. Troubleshooting

| Issue | Cause & Solution |
| --- | --- |
| **`npm` blocked on Windows PowerShell (`npm.ps1 cannot be loaded`)** | Run `npm.cmd run dev` instead of `npm run dev`, or enable local signed scripts: `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`. |
| **npm installation errors** | Clear npm cache (`npm cache clean --force`), ensure Node.js LTS (>=18) is installed (`node -v`), and re-run `npm run setup`. |
| **Node.js version incompatibility** | Install Node.js 18+ LTS from nodejs.org. Verify `node -v` shows `v18.x` or newer. |
| **Port already in use (`EADDRINUSE` on 5000 or 5173)** | Windows PowerShell: `netstat -ano \| findstr :5000` then `Stop-Process -Id <PID> -Force`. macOS/Linux: `lsof -ti:5000 \| xargs kill -9`. Or change `PORT` in `server/.env`. |
| **MongoDB connection failure / timeout** | Confirm `MONGODB_URI` is set in `server/.env`, your internet connection is active, and your Atlas cluster is running (not paused). |
| **Incorrect database credentials (`Authentication failed`)** | Verify the Atlas database username/password and URL-encode special characters using `encodeURIComponent(...)`. |
| **IP address not allowed in MongoDB Atlas** | Open Atlas -> **Network Access** -> **Add Current IP Address**. Wait 30–60 seconds for propagation. |
| **Missing environment variables startup error** | Ensure both `server/.env` and `client/.env` exist (copied from `.env.example`) and `MONGODB_URI` + `JWT_SECRET` are filled. |
| **Admin login failure** | Verify you ran `npm run seed:admin` after setting `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `server/.env`, and check the email/password match. |
| **CORS errors in browser console** | Ensure `CLIENT_URL` in `server/.env` matches the exact origin in your browser address bar (`http://localhost:5173` — no trailing slash). |
| **Authentication cookie not persisting** | Locally, access both frontend and backend via `localhost` (not mixed `127.0.0.1` vs `localhost`). In production, use HTTPS or same-origin deployment (`SERVE_CLIENT=true`). |
| **Frontend API connection errors (`Network Error`)** | Confirm the backend server is running (`http://localhost:5000/api/health` returns `200 OK`) and `VITE_API_URL` in `client/.env` points to `http://localhost:5000/api`. |
| **Email delivery failure** | Check `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` (for Gmail, use an App Password with 2FA enabled). Registrations always still succeed even if SMTP is unconfigured or fails. |
