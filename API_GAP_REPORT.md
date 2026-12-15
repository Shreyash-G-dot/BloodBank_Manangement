# API Gap Analysis & Discrepancy Report

This report compares the existing frontend (`client/src/`) and its current API configuration (`client/src/config/api.js`, `client/src/services/`) against the supplied database schema (`schem.sql`) and **Django REST Framework (DRF)** standards.

---

## 1. Executive Summary of Gaps

| Category | Current Frontend State | Required DRF State | Gap Severity |
|---|---|---|---|
| **API Versioning & Naming** | Unversioned `/api/tables/{tableName}` generic RPC-style routes | Versioned RESTful resource routes `/api/v1/{resource}/` | High |
| **CRUD Completeness** | Missing `GET BY ID` (`retrieve`) and `PATCH` (`partial_update`) across all 12 entities | Full `GET` (list & retrieve), `POST`, `PUT`, `PATCH`, `DELETE` | High |
| **Partial Update HTTP Method** | `App.jsx` sends `PUT` with only `{ request_status }` in `handleToggleRequestStatus` | Must use `PATCH /api/v1/blood-requests/{id}/` | High |
| **Donor / Customer Auth** | `CustomerLoginView.jsx` & `PublicPortalView.jsx` only store profile in `localStorage` | Missing `/api/v1/auth/donor/login/` and `/api/v1/auth/donor/register/` | High |
| **Token Refresh** | No refresh token flow in `authService.js` or `apiClient.js` | Missing `POST /api/v1/auth/token/refresh/` | Medium |
| **Pagination, Search & Filtering** | `TableManagerView.jsx` loads all rows and filters in browser memory | Server-side `?page=`, `?search=`, `?ordering=`, and field filters | Medium |
| **Relationship / Dropdown Lookups** | `RecordModal.jsx` downloads full related tables to render `<select>` options | Dedicated nested/relationship or lightweight lookup endpoints | Medium |
| **Schema vs Frontend Mismatches** | Non-AI PKs (`donor`, `hospital`, `recipient`), `staff.gender` casing, typos | Serializer & constraint alignment required | Medium |

---

## 2. Detailed Gap Breakdown

### 2.1 Missing Endpoints
1. **Authentication & Session**:
   - `POST /api/v1/auth/token/refresh/` — Missing; `apiClient.js` immediately fails with `401` on token expiry without attempting refresh.
   - `POST /api/v1/auth/donor/login/` — Missing; `CustomerLoginView.jsx` and the Donor login tab in `PublicPortalView.jsx` have a full login UI (email/phone, password, blood group) that only writes to `window.localStorage` (`hemopulse_customer_user`) with zero backend verification.
   - `POST /api/v1/auth/donor/register/` — Missing; no backend registration endpoint for new donors from the public portal.
2. **Individual Resource Retrieval (`GET BY ID`)**:
   - `ENDPOINTS.tables` in `client/src/config/api.js` and `bloodBankService.js` have `getTableRows(tableName)` (list) and `updateRow`/`deleteRow` (`byId`), but **no `getRowById(tableName, id)`** method. All 12 entities lack `GET /{id}/` integration on the frontend.
3. **Public Blood Banks Directory**:
   - `GET /api/v1/public/blood-banks/` — Currently `PartnerBloodBanksSection.jsx` relies on `GET /api/public/overview` bundling all banks together without pagination or server-side filtering.
4. **Relationship Endpoints**:
   - Missing nested endpoints for 1:N relationships:
     - `/api/v1/hospitals/{id}/doctors/`
     - `/api/v1/hospitals/{id}/recipients/`
     - `/api/v1/hospitals/{id}/blood-requests/`
     - `/api/v1/blood-banks/{id}/stock/`
     - `/api/v1/donors/{id}/donations/`
     - `/api/v1/donors/{id}/appointments/`
     - `/api/v1/donors/{id}/blood-tests/`

### 2.2 Incomplete CRUD Operations & HTTP Method Mismatches
1. **`PATCH` Missing in `bloodBankService.js`**:
   - `bloodBankService.js` only implements `GET` (list), `POST`, `PUT`, and `DELETE`.
   - In `client/src/App.jsx` (`handleToggleRequestStatus`, line 336), toggling a blood request status calls:
     ```js
     await bloodBankService.updateRow('blood_request', reqRow.request_id, {
       request_status: nextStatus,
     });
     ```
     This sends `PUT /api/tables/blood_request/{id}` with a single field. In DRF, `PUT` validates **all** required fields (`recipient_id`, `hospital_id`, `blood_group`, `request_date`, `priority`, `request_status`) and will reject this request with `400 Bad Request`. It **must** use `PATCH`.
2. **Missing Trailing Slashes & API Version Prefix**:
   - `client/src/config/api.js` uses `/api` without `/v1` and omits trailing slashes (e.g., `/auth/login`, `/dashboard`, `/tables/${tableName}`).
   - DRF defaults to `APPEND_SLASH = True` and `/api/v1/...` versioning; `POST`/`PUT`/`DELETE` requests without trailing slashes can fail or lose request bodies on redirect.

### 2.3 Frontend Features Without Backend Coverage
1. **Donor / Customer Portal Session (`CustomerLoginView.jsx` & `PublicPortalView.jsx`)**:
   - Users can sign in as a donor/customer in the UI, but there is no backend authentication, no donor profile endpoint, and no endpoint for a logged-in donor to view their past donations (`blood_donation`), lab screening results (`blood_test`), or book/view appointments (`appointment`).
2. **Public Portal "Donate" / "Request" Actions**:
   - On `PublicPortalView.jsx`, clicking action buttons on blood group cards or hero CTAs scrolls to the login form (`#portal-login`), rather than submitting an appointment or blood request to the backend. If donor/hospital self-service is desired later, `POST /api/v1/appointments/` (for authenticated donors) would be needed.

### 2.4 Database Schema vs. Frontend Mismatches
1. **Non-Auto-Increment Primary Keys (`donor`, `hospital`, `recipient`)**:
   - In `schem.sql`, `donor_id`, `hospital_id`, and `recipient_id` are `INT PRIMARY KEY` **without** `AUTO_INCREMENT`.
   - However, `client/src/config/entities.js` (`fields`) does **not** render an ID input field in `RecordModal.jsx` when creating records (`autoIncrement: false` is set, yet no manual ID input exists).
   - **Impact**: A DRF `ModelSerializer` using `AutoField` vs `IntegerField(primary_key=True)` will fail `POST` unless the backend auto-generates the next ID (e.g., `MAX(id) + 1` in a transaction) or the schema is updated to `AUTO_INCREMENT`.
2. **Schema Column Typos Mirrored in Frontend**:
   - `hospital.contact_persson` (double `s`) and `hospital.Address` (capital `A`).
   - `doctor.specilization` (missing `a`).
   - `entities.js` currently uses these exact spellings (`Address`, `contact_persson`, `specilization`). DRF serializers must preserve these exact JSON keys unless both schema and frontend are refactored together.
3. **`staff.gender` Case Sensitivity**:
   - `schem.sql` defines: `constraint chk_staff_gender check (gender in ('male', 'female', 'other'))` (lowercase).
   - `client/src/config/entities.js` (line 505) sends `['Male', 'Female', 'Other']` (Title Case).
   - **Impact**: MySQL default case-insensitive collations may accept `'Male'`, but DRF `ChoiceField` or strict SQL constraints will reject `'Male'` unless normalized to lowercase in the serializer or aligned.
4. **Length & Type Discrepancies**:
   - `hospital.phone` is `CHAR(10)` in `schem.sql` vs `VARCHAR(10)` in `doctor`/`staff` and `VARCHAR(15)` in `donor`/`recipient`/`blood_bank`.
   - `blood_donation.blood_group` is `VARCHAR(3)` (fits `AB+`, max 3 chars) while `donor.blood_group` is `VARCHAR(10)` and `blood_stock.blood_group` is `VARCHAR(5)`.
   - `blood_donation.donation_status` is `SET('pending', 'done')` (lowercase), whereas `blood_request.request_status` is `ENUM('Pending', 'Done')` (Title Case).
   - `blood_stock.component_type` is `VARCHAR(50)` in `schem.sql`, while `entities.js` restricts it to `['Whole Blood', 'Plasma', 'Platelets', 'Red Blood Cells', 'Cryoprecipitate']`.
5. **Sensitive Data Exposure Guardrails**:
   - `staff` contains `salary` and `address` — must remain strictly `IsAdminUser` (never exposed on public endpoints).
   - `blood_bank.email` is omitted on `/api/public/overview` and should remain omitted on public endpoints.
   - `blood_test` contains sensitive infectious disease results (`HIV_result`, `Hepatitis_result`, `malaria_result`) — must remain `IsAdminUser` (or strictly scoped to the authenticated donor's own records if a donor portal is added).

---

## 3. Suggested Corrections for Frontend API Alignment (No Backend Implementation)

1. **Update `client/src/config/api.js` (when migrating to DRF)**:
   - Change default `VITE_API_BASE_URL` to `/api/v1`.
   - Replace generic `/tables/${tableName}` with explicit RESTful resource paths (`/donors/`, `/hospitals/`, `/recipients/`, `/blood-banks/`, `/blood-stock/`, `/blood-donations/`, `/blood-requests/`, `/blood-transactions/`, `/doctors/`, `/staff/`, `/blood-tests/`, `/appointments/`).
   - Add trailing slashes to all DRF endpoints.
   - Add `auth.refresh: '/auth/token/refresh/'`, `auth.donorLogin: '/auth/donor/login/'`, `auth.donorRegister: '/auth/donor/register/'`.
2. **Update `client/src/services/bloodBankService.js` (when migrating to DRF)**:
   - Add `getRowById(tableName, id)` (`GET`).
   - Add `patchRow(tableName, id, payload)` (`PATCH`) and update `handleToggleRequestStatus` in `App.jsx` to use `PATCH`.
   - Add query parameter support (`params` object) to `getTableRows(tableName, params)` for server-side `?search=`, `?page=`, `?ordering=`, and entity filters.
3. **Update `client/src/services/apiClient.js` (when migrating to DRF)**:
   - Support automatic JWT refresh on `401` using the refresh token before forcing logout.
   - Handle DRF's standard paginated response shape (`data.results` and `data.count`) as well as DRF validation error shapes (`{ detail: ... }` or `{ field: [errors] }`).
