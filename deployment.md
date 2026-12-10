# HemoPulse Deployment & Architecture Guide

## 1. Project Overview
**HemoPulse** is a Blood Bank Management System featuring:
- A **Public Blood Availability Portal** (`/`) displaying live blood group inventory and searchable partner blood bank centers without exposing sensitive patient, donor, or staff data.
- A **Protected Admin Console** (`/admin/login`, `/admin`, `/admin/:table`) providing an operational dashboard and full CRUD management across 12 clinical entities (`blood_stock`, `blood_request`, `blood_donation`, `blood_transaction`, `blood_test`, `appointment`, `donor`, `recipient`, `hospital`, `blood_bank`, `doctor`, `staff`).
- A **Dual-Mode Frontend Architecture** that runs either standalone on Vercel with built-in seed data (`VITE_ENABLE_SEED_DATA=true`) or connected to the Express/MySQL backend (`VITE_ENABLE_SEED_DATA=false`).

---

## 2. Technology Stack & Detected Versions
| Layer | Technology | Version |
| :--- | :--- | :--- |
| Frontend Framework | React (`react`, `react-dom`) | `^19.0.0` (installed `19.3.1`) |
| Build Tool & Dev Server | Vite (`vite`, `@vitejs/plugin-react`) | `^6.2.0` (installed `6.4.6`) |
| Styling | Tailwind CSS v4 (`tailwindcss`, `@tailwindcss/vite`) | `^4.0.9` (installed `4.3.5`) |
| Icons | `lucide-react` | `^0.475.0` |
| Unit / Service Testing | `vitest` | Installed in `client/package.json` |
| Optional Local Backend | Express (`express`), `cors`, `dotenv`, `mysql2` | `express ^4.21.2`, `mysql2 ^3.12.0` |
| Database Schema | MySQL 8.0 (`database/schema.sql`) | 12 tables |

---

## 3. System Requirements
- **Node.js:** `>= 20.0.0` (verified on `v22.13.1`)
- **Package Manager:** `npm` `>= 10` (verified on `10.9.2`)
- **Git** & a **GitHub** account
- **Vercel** account (Hobby or Pro)
- *(Optional, for full-stack backend mode)* **MySQL Server 8.0**

---

## 4. Project Folder Structure
```text
BloodBank/
├── vercel.json                       # Vercel root build, output, and SPA fallback rewrites
├── package.json                      # Root scripts (dev, build, start, install:all)
├── .gitignore                        # Excludes node_modules, dist, .env, server/data, logs
├── deployment.md                     # This deployment guide
├── database/
│   └── schema.sql                    # 12-table MySQL schema & seed SQL
├── server/                           # Optional Node.js + Express + MySQL API
│   ├── .env.example
│   ├── db.js
│   ├── index.js
│   ├── localStore.js
│   └── routes/
└── client/                           # Vercel-deployable Vite + React frontend
    ├── .env.example                  # Frontend environment variable template
    ├── index.html
    ├── package.json
    ├── vite.config.js
    ├── public/
    │   ├── favicon.svg
    │   └── images/                   # Custom SVG blood bank illustrations
    └── src/
        ├── App.jsx                   # Route orchestration & lazy-loaded views
        ├── main.jsx                  # Entry point wrapped with ErrorBoundary
        ├── index.css
        ├── config/
        │   ├── api.js                # Centralized API URL, timeout & seed mode toggle
        │   └── entities.js           # 12-table UI schemas and field validations
        ├── data/
        │   └── seedData.js           # Predefined sample dataset for all 12 tables
        ├── services/
        │   ├── apiClient.js          # Fetch wrapper (timeout, auth, JSON/FormData, CORS errors)
        │   ├── authService.js        # Login / session / logout service
        │   ├── bloodBankService.js   # Unified data service (Seed vs Backend mode)
        │   └── mockService.js        # Local in-memory seed service
        ├── utils/
        │   └── routing.js            # Route parser & admin tab URL builder
        ├── components/
        │   ├── AdminLoginView.jsx
        │   ├── DashboardView.jsx
        │   ├── ErrorBoundary.jsx
        │   ├── NotFoundView.jsx      # Professional 404 Not Found page
        │   ├── PublicPortalView.jsx
        │   ├── RecordModal.jsx
        │   ├── StatusBadge.jsx
        │   └── TableManagerView.jsx
        └── __tests__/                # Vitest unit & service tests
```

---

## 5. Installation Instructions
From the repository root:
```bash
# Install frontend dependencies
npm --prefix client install

# (Optional) Install root & backend dependencies for full-stack local development
npm install
npm --prefix server install
```

---

## 6. Local Development Setup
### Option A: Frontend Only (Seed Data Mode)
1. Copy `client/.env.example` to `client/.env`:
   ```bash
   cp client/.env.example client/.env
   ```
   *(On Windows PowerShell: `Copy-Item client\.env.example client\.env`)*
2. Ensure `client/.env` contains:
   ```env
   VITE_ENABLE_SEED_DATA=true
   VITE_API_BASE_URL=/api
   VITE_API_TIMEOUT_MS=10000
   ```
3. Start the Vite dev server:
   ```bash
   npm --prefix client run dev
   ```
4. Open `http://localhost:5173`.

### Option B: Full-Stack Local (React + Express + MySQL / Local Store)
1. Configure `client/.env`:
   ```env
   VITE_ENABLE_SEED_DATA=false
   VITE_API_BASE_URL=/api
   VITE_API_TIMEOUT_MS=10000
   ```
2. Configure `server/.env` from `server/.env.example` with your MySQL credentials (`DB_MODE=auto`, `DB_HOST=localhost`, `DB_PORT=3306`, `DB_USER=root`, `DB_PASSWORD=...`, `DB_NAME=Blood_Bank_Management_System`, `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `AUTH_SECRET`).
3. Start both servers from the root:
   ```bash
   npm run dev
   ```

---

## 7. Environment Variables Explanation
All frontend environment variables live in `client/.env` (never commit `.env`) and **must** start with `VITE_`:

| Variable | Description | Example |
| :--- | :--- | :--- |
| `VITE_ENABLE_SEED_DATA` | Switches between built-in seed data (`true`) and live backend API (`false`). | `true` |
| `VITE_API_BASE_URL` | Base URL for all API calls when `VITE_ENABLE_SEED_DATA=false`. | `/api` or `https://api.yourdomain.com/api` |
| `VITE_API_TIMEOUT_MS` | Request timeout in milliseconds before aborting (`AbortController`). | `10000` |

**Security rule:** Never place MySQL passwords, `AUTH_SECRET`, or admin passwords in `client/.env` or any `VITE_*` variable—those belong strictly on your backend server (`server/.env`).

---

## 8. Seed Data Enable / Disable Instructions
- **Enable Seed Mode (standalone Vercel demo):**
  Set `VITE_ENABLE_SEED_DATA=true` in `client/.env` (locally) or in **Vercel → Project Settings → Environment Variables**.
  - Loads all 12 tables from `client/src/data/seedData.js`.
  - Dashboard KPIs, blood group filtering, search, CSV export, and in-memory CRUD work immediately.
  - Admin Login accepts any username and password (4+ characters) for demo exploration.
- **Disable Seed Mode (real backend integration):**
  Set `VITE_ENABLE_SEED_DATA=false` and set `VITE_API_BASE_URL` to your backend API URL.
  - Zero fake records are shown. Empty databases render clean empty states, and network/CORS errors display an explicit retry banner.

*(Vite bakes `VITE_*` variables at build time, so **redeploy** on Vercel whenever you change an environment variable.)*

---

## 9. API Backend Configuration
All endpoints are defined in one place: `client/src/config/api.js`.
`client/src/services/apiClient.js` handles:
- `VITE_API_BASE_URL` prefixing
- `Authorization: Bearer <token>` header injection from `sessionStorage`
- JSON and `multipart/form-data` bodies
- `AbortController` timeouts (`VITE_API_TIMEOUT_MS`)
- Normalized `ApiError` objects for `401` session expiration, HTTP errors, timeouts, and CORS/network errors

---

## 10. Production Build Instructions
Test the exact production build Vercel runs:
```bash
npm --prefix client install
npm --prefix client run build
```
Preview the built static bundle locally:
```bash
npm --prefix client run preview
```
Production output is generated in `client/dist/`.

---

## 11. Vercel Account Setup
1. Visit [https://vercel.com](https://vercel.com) and click **Sign Up** (continue with **GitHub** so repository imports work automatically).
2. Grant Vercel access to your GitHub account/repositories when prompted.

---

## 12. GitHub Repository Setup
1. Sign in to [https://github.com](https://github.com).
2. Create a new repository (or use your existing `BloodBank_Manangement` repository).
3. Verify `.gitignore` excludes `.env`, `.env.*` (while keeping `!.env.example`), `node_modules/`, `dist/`, `client/dist/`, and `server/data/`.

---

## 13. Pushing the Project to GitHub
If initializing from scratch:
```bash
git init
git add .
git commit -m "Prepare HemoPulse frontend for Vercel deployment"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```
If your repository already exists:
```bash
git add .
git commit -m "Prepare HemoPulse frontend for Vercel deployment"
git push origin main
```

---

## 14. Connecting GitHub with Vercel
1. In the Vercel Dashboard, click **Add New… → Project**.
2. Locate your GitHub repository in the **Import Git Repository** list and click **Import**.

---

## 15. Configuring Vercel Project Settings
Because `vercel.json` is already committed at the repository root, keep **Root Directory** as `./` (the repo root). Verify these settings in Vercel:
- **Framework Preset:** `Vite` (or `Other`—`vercel.json` explicitly configures the build)
- **Install Command:** `npm --prefix client install`
- **Build Command:** `npm --prefix client run build`
- **Output Directory:** `client/dist`
- **Node.js Version:** `20.x` or `22.x`

---

## 16. Configuring Production Environment Variables
In Vercel before clicking **Deploy** (or under **Settings → Environment Variables**):
1. Add `VITE_ENABLE_SEED_DATA` = `true` (for standalone demo) or `false` (when your backend is deployed).
2. Add `VITE_API_BASE_URL` = `/api` (or `https://your-backend-api.com/api` when `VITE_ENABLE_SEED_DATA=false`).
3. Add `VITE_API_TIMEOUT_MS` = `10000`.
4. Select **Production**, **Preview**, and **Development** checkboxes, then save.

---

## 17. Deploying the Project
1. Click **Deploy**.
2. Vercel installs `client` dependencies, runs `npm --prefix client run build`, uploads `client/dist`, and applies SPA rewrites from `vercel.json`.
3. Once complete, click the generated `https://<your-project>.vercel.app` URL.

---

## 18. Testing the Deployed Application
Verify each route and interaction on your live Vercel URL:
1. `/` — Public Portal loads blood group cards, SVG illustrations, and Blood Bank Centers search filter.
2. `/admin/login` — Sign-in page loads cleanly; in Seed Mode, sign in with any username and 4+ character password.
3. `/admin` and `/admin/blood_stock` — Dashboard KPIs, tables, search, blood group filter pills, Add/Edit modal, Delete confirmation, and CSV export work.
4. **Browser Refresh & Direct URL:** Refresh the browser while on `/admin/blood_stock` and `/admin/login` to verify `vercel.json` SPA rewrites serve `index.html` without a Vercel 404.
5. **404 Page:** Visit `/nonexistent-page` or `/admin/invalid` and confirm the custom **404 Page Not Found** view renders with **Go Back** and **Return to Homepage** buttons.
6. **Responsive Check:** Test desktop (`1280px+`), tablet (`768px`), and mobile (`375px`) layouts using browser DevTools.

---

## 19. Custom Domain Configuration
1. Go to **Vercel Dashboard → Your Project → Settings → Domains**.
2. Enter your domain (e.g., `hemopulse.yourdomain.com`) and click **Add**.
3. Add the DNS `A` or `CNAME` record provided by Vercel at your DNS registrar.
4. Vercel automatically issues and renews HTTPS/SSL certificates.

---

## 20. Troubleshooting Common Deployment Errors
- **Blank screen or 404 on page refresh (`/admin/login`):**
  Ensure `vercel.json` is at the repository root with `"rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]`.
- **"Backend connection issue" on Vercel when expecting demo data:**
  Confirm `VITE_ENABLE_SEED_DATA=true` is set in Vercel **Environment Variables** and trigger a **Redeploy** (remember Vite reads `VITE_*` variables during `vite build`).
- **CORS error after connecting a future backend:**
  In your Express backend (`server/index.js`), configure `cors({ origin: ['https://your-app.vercel.app', 'http://localhost:5173'] })`.
- **Build fails with missing package or Node version error:**
  Ensure Vercel Project Settings uses Node.js `20.x` or `22.x` and Install Command is `npm --prefix client install`.

---

## 21. How to Update the Project After Deployment
1. Edit code locally in `client/src/`.
2. Run tests and production build locally:
   ```bash
   npm --prefix client test
   npm --prefix client run build
   ```
3. Commit and push to GitHub:
   ```bash
   git add .
   git commit -m "Update frontend functionality"
   git push origin main
   ```

---

## 22. How to Redeploy New Changes
- **Automatic:** Pushing to `main` automatically triggers a new **Production Deployment** on Vercel.
- **Preview Branches:** Pushing to any feature branch (e.g., `git push origin feature/my-change`) automatically creates a unique **Preview Deployment URL** on Vercel without affecting production.
- **Manual:** In **Vercel Dashboard → Deployments**, open the `...` menu on any deployment and click **Redeploy**.

---

## 23. How to Configure a Future Backend
1. Deploy your Express + MySQL backend (`server/` + `database/schema.sql`) to a Node/MySQL host (e.g., Railway, Render, Fly.io, AWS, or DigitalOcean).
2. Enable CORS on the backend for your Vercel domain.
3. In Vercel **Settings → Environment Variables**:
   - Set `VITE_ENABLE_SEED_DATA` = `false`
   - Set `VITE_API_BASE_URL` = `https://your-deployed-backend.com/api`
4. Click **Redeploy** in Vercel. No frontend component edits are needed—`client/src/config/api.js` and `client/src/services/*` automatically switch to your live backend.

---

## 24. Rollback Instructions
1. Open **Vercel Dashboard → Your Project → Deployments**.
2. Find the last known working deployment in the list.
3. Click the `...` menu → **Promote to Production** (instant rollback with zero rebuild wait).
4. Optionally revert the commit in Git (`git revert <commit-hash> && git push origin main`) so Git matches production.

---

## 25. Production Maintenance Checklist
- [ ] Run `npm --prefix client audit` regularly for dependency security advisories.
- [ ] Keep `VITE_*` variables strictly public-safe (zero secrets/passwords in frontend env).
- [ ] Verify `/`, `/admin/login`, `/admin`, and `/404` after each release.
- [ ] Monitor Vercel Build & Runtime Logs after environment or dependency updates.
- [ ] Back up MySQL data regularly once connected to a live backend.
