# API Requirements Specification (Frontend → Database → DRF API)

This document maps every frontend page, component, and user action in the **HemoPulse Blood Bank Management System** (`client/src/`) to its underlying database table(s) in `schem.sql` and its required **Django REST Framework (DRF)** `/api/v1/` endpoint specification.

> **Status Legend**:
> - **Existing (Needs DRF Alignment)**: Implemented in the current frontend (`client/src/config/api.js`) using non-DRF `/api/...` paths; requires alignment to `/api/v1/...`.
> - **Proposed (Missing)**: Required by frontend UI/UX or DRF standards but not currently wired to a backend endpoint.

---

## 1. Public Portal Module (`/`)

**Frontend Files**: `client/src/components/PublicPortalView.jsx`, `LiveBloodAvailabilitySection.jsx`, `PartnerBloodBanksSection.jsx`, `BloodGroupCard.jsx`, `StatStrip.jsx`

| Component / Section | User Action | Related DB Table(s) | Required API Endpoint (DRF) | HTTP Method | Parameters / Query | Request Body | Expected Response (JSON) | Auth Requirement | Status |
|---|---|---|---|---|---|---|---|---|---|
| App / Public Portal Health Check | Load public portal or click **Sync / Retry Connection** | System / DB connection | `/api/v1/health/` | `GET` | None | None | `{ "ok": true, "mode": "django", "database": "Blood_Bank_Management_System", "timestamp": "..." }` | `AllowAny` (Public) | Existing (`/api/health`) |
| Public Overview / Hero / StatStrip / Live Blood Availability / Partner Centers | Load `/` or click **Refresh** | `blood_stock`, `blood_bank`, `hospital`, `donor`, `blood_request` | `/api/v1/public/overview/` | `GET` | Optional: `?blood_group=O%2B`, `?city=Mumbai` | None | `{ "fetchedAt": "...", "summary": { "total_units", "total_banks", "total_hospitals", "total_donors", "fulfilled_requests", "pending_requests" }, "bloodInventory": [...], "bloodBanks": [...] }` | `AllowAny` (Public) | Existing (`/api/public/overview`) |
| Partner Blood Banks Section | Filter centers by city, blood group, or search text; view center details | `blood_bank`, `blood_stock` | `/api/v1/public/blood-banks/` | `GET` | `?city=`, `?blood_group=`, `?search=`, `?page=`, `?page_size=` | None | Paginated list of public blood bank records (excluding sensitive fields like internal emails if restricted) with `available_groups` and `total_units` | `AllowAny` (Public) | Proposed (Missing dedicated endpoint; currently bundled in overview) |

---

## 2. Authentication & Session Module (`/login`, `/admin/login`, `/`)

**Frontend Files**: `client/src/components/AdminLoginView.jsx`, `CustomerLoginView.jsx`, `PublicPortalView.jsx` (merged login section), `App.jsx`, `client/src/services/authService.js`

| Page / Component | User Action | Related DB Table(s) | Required API Endpoint (DRF) | HTTP Method | Parameters | Request Body | Expected Response (JSON) | Auth Requirement | Status |
|---|---|---|---|---|---|---|---|---|---|
| `AdminLoginView` / `PublicPortalView` (Admin Tab) | Submit admin username & password | Django `auth_user` (Internal auth table) | `/api/v1/auth/login/` | `POST` | None | `{ "username": "string", "password": "string" }` | `{ "access": "jwt...", "refresh": "jwt...", "user": { "id": 1, "username": "admin", "role": "admin" }, "expiresAt": "..." }` | `AllowAny` | Existing (`/api/auth/login`) |
| `App.jsx` (`verifySession`) | Verify stored bearer token on page load | Django `auth_user` | `/api/v1/auth/me/` | `GET` | None | None | `{ "authenticated": true, "user": { "id": 1, "username": "admin", "role": "admin" }, "expiresAt": "..." }` | `IsAuthenticated` | Existing (`/api/auth/me`) |
| `App.jsx` (`handleLogout`) | Click **Sign Out** in profile menu | Token blacklist / session | `/api/v1/auth/logout/` | `POST` | None | `{ "refresh": "jwt..." }` (optional for blacklist) | `{ "ok": true }` | `IsAuthenticated` | Existing (`/api/auth/logout`) |
| Token Refresh (Session Persistence) | Refresh expired access token automatically | Django `auth_user` / JWT | `/api/v1/auth/token/refresh/` | `POST` | None | `{ "refresh": "jwt..." }` | `{ "access": "jwt..." }` | `AllowAny` (Valid refresh token) | Proposed (Missing) |
| `CustomerLoginView` / `PublicPortalView` (Donor Tab) | Sign in as Donor / Customer using email/phone, password, name, blood group | `donor` + auth user | `/api/v1/auth/donor/login/` | `POST` | None | `{ "email": "string", "password": "string" }` | `{ "access": "jwt...", "refresh": "jwt...", "user": { "donor_id": 1, "name": "...", "email": "...", "blood_group": "O+", "role": "donor" } }` | `AllowAny` | Proposed (Currently `localStorage` only) |
| `CustomerLoginView` / Donor Registration | Register new donor account | `donor` + auth user | `/api/v1/auth/donor/register/` | `POST` | None | `{ "name": "string", "email": "string", "phone": "string", "blood_group": "O+", "age": 22, "city": "Mumbai", "password": "string" }` | `201 Created` with donor profile and tokens | `AllowAny` | Proposed (Missing) |

---

## 3. Admin Dashboard & Analytics Module (`/admin`, `/admin/dashboard`)

**Frontend Files**: `client/src/components/DashboardView.jsx`, `AdminDashboardPanels.jsx`, `AdminCharts.jsx`, `App.jsx`

| Component | User Action | Related DB Table(s) | Required API Endpoint (DRF) | HTTP Method | Parameters | Request Body | Expected Response (JSON) | Auth Requirement | Status |
|---|---|---|---|---|---|---|---|---|---|
| `DashboardView` (`AdminKpiGrid`, `AdminInventoryMonitor`, `AdminCharts`, `AdminInsightsStrip`, `AdminRequestsTable`, `AdminActivityFeed`, `AdminCriticalAlertsPanel`) | Load dashboard, auto-refresh (5s/10s/30s), or click **Sync** | `donor`, `hospital`, `recipient`, `blood_bank`, `blood_stock`, `blood_donation`, `blood_request`, `blood_transaction`, `doctor`, `staff`, `blood_test`, `appointment` | `/api/v1/dashboard/` | `GET` | Optional: `?days=30` | None | `{ "fetchedAt", "counts": {...}, "bloodInventory": [...], "componentBreakdown": [...], "expiringStock": [...], "urgentRequests": [...], "recentTransactions": [...], "upcomingAppointments": [...], "flaggedTests": [...] }` | `IsAdminUser` | Existing (`/api/dashboard`) |
| `AdminRequestsTable` | Click **Mark Done** / **Reopen** toggle button on a request row | `blood_request` | `/api/v1/blood-requests/{id}/` | `PATCH` | Path: `id` (`request_id`) | `{ "request_status": "Done" \| "Pending" }` | Updated `blood_request` object (`200 OK`) | `IsAdminUser` | Existing uses `PUT /api/tables/blood_request/{id}` (Mismatch: partial payload sent via PUT) |

---

## 4. Admin Table Manager & CRUD Modules (`/admin/{entity}`)

**Frontend Files**: `client/src/components/TableManagerView.jsx`, `RecordModal.jsx`, `client/src/config/entities.js`, `App.jsx`

Every entity in `ENTITIES` (`client/src/config/entities.js`) supports the following standard UI interactions:
1. **View Table** (List rows with search, blood group filter, status filter, CSV export).
2. **Add Record** (`RecordModal` create form, including loading related dropdowns).
3. **Edit Record** (`RecordModal` edit form).
4. **Delete Record** (Inline confirmation + delete).

### 4.1 `blood_stock` (`/admin/blood_stock`)

| Action | Related DB Table(s) | DRF Endpoint | Method | Query / Path Params | Request Body | Expected Response | Auth |
|---|---|---|---|---|---|---|---|
| List stock batches | `blood_stock`, `blood_bank` | `/api/v1/blood-stock/` | `GET` | `?search=`, `?blood_group=`, `?component_type=`, `?bank_id=`, `?ordering=`, `?page=`, `?page_size=` | None | Paginated list of stock records with `bank_name`, `bank_city`, `days_to_expiry` | `IsAdminUser` |
| Retrieve stock batch | `blood_stock`, `blood_bank` | `/api/v1/blood-stock/{id}/` | `GET` | Path: `id` (`stock_id`) | None | Single stock batch object | `IsAdminUser` |
| Create stock batch | `blood_stock` | `/api/v1/blood-stock/` | `POST` | None | `bank_id` (req), `blood_group` (req), `component_type` (req), `units_available` (req, >=0), `collection_date` (req), `expiry_date` (req, >= collection_date) | `201 Created` stock object | `IsAdminUser` |
| Full update stock batch | `blood_stock` | `/api/v1/blood-stock/{id}/` | `PUT` | Path: `id` | All required fields | `200 OK` updated object | `IsAdminUser` |
| Partial update stock batch | `blood_stock` | `/api/v1/blood-stock/{id}/` | `PATCH` | Path: `id` | Any subset of editable fields | `200 OK` updated object | `IsAdminUser` |
| Delete stock batch | `blood_stock` | `/api/v1/blood-stock/{id}/` | `DELETE` | Path: `id` | None | `204 No Content` (or `409 Conflict` if referenced by `blood_transaction`) | `IsAdminUser` |

### 4.2 `blood_request` (`/admin/blood_request`)

| Action | Related DB Table(s) | DRF Endpoint | Method | Query / Path Params | Request Body | Expected Response | Auth |
|---|---|---|---|---|---|---|---|
| List blood requests | `blood_request`, `recipient`, `hospital` | `/api/v1/blood-requests/` | `GET` | `?search=`, `?blood_group=`, `?request_status=`, `?priority=`, `?hospital_id=`, `?recipient_id=`, `?ordering=`, `?page=` | None | Paginated list with `recipient_name`, `hospital_address`, `hospital_city` | `IsAdminUser` |
| Retrieve blood request | `blood_request`, `recipient`, `hospital` | `/api/v1/blood-requests/{id}/` | `GET` | Path: `id` (`request_id`) | None | Single blood request object | `IsAdminUser` |
| Create blood request | `blood_request` | `/api/v1/blood-requests/` | `POST` | None | `recipient_id` (req), `hospital_id` (req), `blood_group` (req), `request_date` (req), `priority` (`High`\|`Low`), `request_status` (`Pending`\|`Done`) | `201 Created` object | `IsAdminUser` |
| Full / Partial update | `blood_request` | `/api/v1/blood-requests/{id}/` | `PUT` / `PATCH` | Path: `id` | Editable fields (or `{ request_status }` for PATCH) | `200 OK` updated object | `IsAdminUser` |
| Delete blood request | `blood_request` | `/api/v1/blood-requests/{id}/` | `DELETE` | Path: `id` | None | `204 No Content` (`409` if referenced by `blood_transaction`) | `IsAdminUser` |

### 4.3 `blood_donation` (`/admin/blood_donation`)

| Action | Related DB Table(s) | DRF Endpoint | Method | Query / Path Params | Request Body | Expected Response | Auth |
|---|---|---|---|---|---|---|---|
| List donations | `blood_donation`, `donor`, `blood_bank` | `/api/v1/blood-donations/` | `GET` | `?search=`, `?blood_group=`, `?donation_status=`, `?donor_id=`, `?bank_id=`, `?ordering=`, `?page=` | None | Paginated list with `donor_name`, `bank_name` | `IsAdminUser` |
| Retrieve donation | `blood_donation` | `/api/v1/blood-donations/{id}/` | `GET` | Path: `id` (`donation_id`) | None | Single donation object | `IsAdminUser` |
| Create donation | `blood_donation` | `/api/v1/blood-donations/` | `POST` | None | `donor_id` (req), `bank_id` (req), `donation_date` (req), `blood_group` (req), `quantity` (req, `< 350`), `hemoglobin_level` (req), `donation_status` (`pending`\|`done`) | `201 Created` object | `IsAdminUser` |
| Full / Partial update | `blood_donation` | `/api/v1/blood-donations/{id}/` | `PUT` / `PATCH` | Path: `id` | Editable fields | `200 OK` updated object | `IsAdminUser` |
| Delete donation | `blood_donation` | `/api/v1/blood-donations/{id}/` | `DELETE` | Path: `id` | None | `204 No Content` (`409` if referenced by `blood_test`) | `IsAdminUser` |

### 4.4 `blood_transaction` (`/admin/blood_transaction`)

| Action | Related DB Table(s) | DRF Endpoint | Method | Query / Path Params | Request Body | Expected Response | Auth |
|---|---|---|---|---|---|---|---|
| List transactions | `blood_transaction`, `blood_request`, `blood_stock`, `blood_bank` | `/api/v1/blood-transactions/` | `GET` | `?search=`, `?status=`, `?transaction_type=`, `?request_id=`, `?stock_id=`, `?ordering=`, `?page=` | None | Paginated list with `request_blood_group`, `component_type`, `bank_name` | `IsAdminUser` |
| Retrieve transaction | `blood_transaction` | `/api/v1/blood-transactions/{id}/` | `GET` | Path: `id` (`transaction_id`) | None | Single transaction object | `IsAdminUser` |
| Create transaction | `blood_transaction` | `/api/v1/blood-transactions/` | `POST` | None | `request_id` (req), `stock_id` (req), `transaction_date` (req), `units_issued` (req, >=1), `transaction_type` (req), `status` (req) | `201 Created` object | `IsAdminUser` |
| Full / Partial update | `blood_transaction` | `/api/v1/blood-transactions/{id}/` | `PUT` / `PATCH` | Path: `id` | Editable fields | `200 OK` updated object | `IsAdminUser` |
| Delete transaction | `blood_transaction` | `/api/v1/blood-transactions/{id}/` | `DELETE` | Path: `id` | None | `204 No Content` | `IsAdminUser` |

### 4.5 `blood_test` (`/admin/blood_test`)

| Action | Related DB Table(s) | DRF Endpoint | Method | Query / Path Params | Request Body | Expected Response | Auth |
|---|---|---|---|---|---|---|---|
| List lab tests | `blood_test`, `blood_donation`, `donor` | `/api/v1/blood-tests/` | `GET` | `?search=`, `?blood_group=`, `?HIV_result=`, `?Hepatitis_result=`, `?malaria_result=`, `?flagged=true`, `?ordering=`, `?page=` | None | Paginated list with `donor_name` | `IsAdminUser` |
| Retrieve lab test | `blood_test` | `/api/v1/blood-tests/{id}/` | `GET` | Path: `id` (`test_id`) | None | Single lab test object | `IsAdminUser` |
| Create lab test | `blood_test` | `/api/v1/blood-tests/` | `POST` | None | `donation_id` (req), `donor_id` (req), `blood_group` (req), `HIV_result` (req), `Hepatitis_result` (req), `malaria_result` (req), `test_date` (req) | `201 Created` object | `IsAdminUser` |
| Full / Partial update | `blood_test` | `/api/v1/blood-tests/{id}/` | `PUT` / `PATCH` | Path: `id` | Editable fields | `200 OK` updated object | `IsAdminUser` |
| Delete lab test | `blood_test` | `/api/v1/blood-tests/{id}/` | `DELETE` | Path: `id` | None | `204 No Content` | `IsAdminUser` |

### 4.6 `appointment` (`/admin/appointment`)

| Action | Related DB Table(s) | DRF Endpoint | Method | Query / Path Params | Request Body | Expected Response | Auth |
|---|---|---|---|---|---|---|---|
| List appointments | `appointment`, `donor`, `blood_bank` | `/api/v1/appointments/` | `GET` | `?search=`, `?appointment_status=`, `?purpose=`, `?donor_id=`, `?bank_id=`, `?appointment_date=`, `?ordering=`, `?page=` | None | Paginated list with `donor_name`, `bank_name` | `IsAdminUser` |
| Retrieve appointment | `appointment` | `/api/v1/appointments/{id}/` | `GET` | Path: `id` (`appointment_id`) | None | Single appointment object | `IsAdminUser` |
| Create appointment | `appointment` | `/api/v1/appointments/` | `POST` | None | `donor_id` (req), `bank_id` (req), `appointment_date` (req), `appointment_time` (req), `purpose` (req), `appointment_status` (req), `remarks` (opt) | `201 Created` object | `IsAdminUser` |
| Full / Partial update | `appointment` | `/api/v1/appointments/{id}/` | `PUT` / `PATCH` | Path: `id` | Editable fields | `200 OK` updated object | `IsAdminUser` |
| Delete appointment | `appointment` | `/api/v1/appointments/{id}/` | `DELETE` | Path: `id` | None | `204 No Content` | `IsAdminUser` |

### 4.7 `donor` (`/admin/donor`)

| Action | Related DB Table(s) | DRF Endpoint | Method | Query / Path Params | Request Body | Expected Response | Auth |
|---|---|---|---|---|---|---|---|
| List donors | `donor` | `/api/v1/donors/` | `GET` | `?search=`, `?blood_group=`, `?city=`, `?ordering=`, `?page=` | None | Paginated list of donors | `IsAdminUser` |
| Retrieve donor | `donor` | `/api/v1/donors/{id}/` | `GET` | Path: `id` (`donor_id`) | None | Single donor object | `IsAdminUser` |
| Create donor | `donor` | `/api/v1/donors/` | `POST` | None | `name` (req), `age` (req, >=18), `blood_group` (req), `phone` (req, unique), `city` (opt), `email` (req, unique) | `201 Created` object (backend auto-generates `donor_id` if non-AI) | `IsAdminUser` |
| Full / Partial update | `donor` | `/api/v1/donors/{id}/` | `PUT` / `PATCH` | Path: `id` | Editable fields | `200 OK` updated object | `IsAdminUser` |
| Delete donor | `donor` | `/api/v1/donors/{id}/` | `DELETE` | Path: `id` | None | `204 No Content` (`409` if referenced by donations/tests/appointments) | `IsAdminUser` |

### 4.8 `recipient` (`/admin/recipient`)

| Action | Related DB Table(s) | DRF Endpoint | Method | Query / Path Params | Request Body | Expected Response | Auth |
|---|---|---|---|---|---|---|---|
| List recipients | `recipient`, `hospital` | `/api/v1/recipients/` | `GET` | `?search=`, `?blood_group=`, `?hospital_id=`, `?city=`, `?ordering=`, `?page=` | None | Paginated list with `hospital_address`, `hospital_city` | `IsAdminUser` |
| Retrieve recipient | `recipient` | `/api/v1/recipients/{id}/` | `GET` | Path: `id` (`recipient_id`) | None | Single recipient object | `IsAdminUser` |
| Create recipient | `recipient` | `/api/v1/recipients/` | `POST` | None | `hospital_id` (req), `name` (req), `age` (req, >=0), `blood_group` (req), `phone` (req, unique), `city` (opt), `gender` (req) | `201 Created` object | `IsAdminUser` |
| Full / Partial update | `recipient` | `/api/v1/recipients/{id}/` | `PUT` / `PATCH` | Path: `id` | Editable fields | `200 OK` updated object | `IsAdminUser` |
| Delete recipient | `recipient` | `/api/v1/recipients/{id}/` | `DELETE` | Path: `id` | None | `204 No Content` (`409` if referenced by `blood_request`) | `IsAdminUser` |

### 4.9 `hospital` (`/admin/hospital`)

| Action | Related DB Table(s) | DRF Endpoint | Method | Query / Path Params | Request Body | Expected Response | Auth |
|---|---|---|---|---|---|---|---|
| List hospitals | `hospital` | `/api/v1/hospitals/` | `GET` | `?search=`, `?city=`, `?ordering=`, `?page=` | None | Paginated list of hospitals | `IsAdminUser` |
| Retrieve hospital | `hospital` | `/api/v1/hospitals/{id}/` | `GET` | Path: `id` (`hospital_id`) | None | Single hospital object | `IsAdminUser` |
| Create hospital | `hospital` | `/api/v1/hospitals/` | `POST` | None | `Address` (req), `city` (req), `phone` (req, max 10, unique), `register_number` (req), `contact_persson` (req, max 20) | `201 Created` object | `IsAdminUser` |
| Full / Partial update | `hospital` | `/api/v1/hospitals/{id}/` | `PUT` / `PATCH` | Path: `id` | Editable fields | `200 OK` updated object | `IsAdminUser` |
| Delete hospital | `hospital` | `/api/v1/hospitals/{id}/` | `DELETE` | Path: `id` | None | `204 No Content` (`409` if referenced by `recipient`, `blood_request`, `doctor`) | `IsAdminUser` |

### 4.10 `blood_bank` (`/admin/blood_bank`)

| Action | Related DB Table(s) | DRF Endpoint | Method | Query / Path Params | Request Body | Expected Response | Auth |
|---|---|---|---|---|---|---|---|
| List blood banks | `blood_bank` | `/api/v1/blood-banks/` | `GET` | `?search=`, `?city=`, `?state=`, `?ordering=`, `?page=` | None | Paginated list of blood banks | `IsAdminUser` |
| Retrieve blood bank | `blood_bank` | `/api/v1/blood-banks/{id}/` | `GET` | Path: `id` (`bank_id`) | None | Single blood bank object | `IsAdminUser` |
| Create blood bank | `blood_bank` | `/api/v1/blood-banks/` | `POST` | None | `bank_name` (req), `address` (req), `city` (req), `state` (opt), `phone` (req), `email` (req, unique) | `201 Created` object | `IsAdminUser` |
| Full / Partial update | `blood_bank` | `/api/v1/blood-banks/{id}/` | `PUT` / `PATCH` | Path: `id` | Editable fields | `200 OK` updated object | `IsAdminUser` |
| Delete blood bank | `blood_bank` | `/api/v1/blood-banks/{id}/` | `DELETE` | Path: `id` | None | `204 No Content` (`409` if referenced by `blood_stock`, `blood_donation`, `appointment`) | `IsAdminUser` |

### 4.11 `doctor` (`/admin/doctor`)

| Action | Related DB Table(s) | DRF Endpoint | Method | Query / Path Params | Request Body | Expected Response | Auth |
|---|---|---|---|---|---|---|---|
| List doctors | `doctor`, `hospital` | `/api/v1/doctors/` | `GET` | `?search=`, `?hospital_id=`, `?specilization=`, `?ordering=`, `?page=` | None | Paginated list with `hospital_address`, `hospital_city` | `IsAdminUser` |
| Retrieve doctor | `doctor` | `/api/v1/doctors/{id}/` | `GET` | Path: `id` (`doctor_id`) | None | Single doctor object | `IsAdminUser` |
| Create doctor | `doctor` | `/api/v1/doctors/` | `POST` | None | `doctor_name` (req), `specilization` (req), `hospital_id` (req), `phone` (req, 10 chars, unique), `email` (req, unique), `experience` (req, >=0), `licence_number` (req, unique) | `201 Created` object | `IsAdminUser` |
| Full / Partial update | `doctor` | `/api/v1/doctors/{id}/` | `PUT` / `PATCH` | Path: `id` | Editable fields | `200 OK` updated object | `IsAdminUser` |
| Delete doctor | `doctor` | `/api/v1/doctors/{id}/` | `DELETE` | Path: `id` | None | `204 No Content` | `IsAdminUser` |

### 4.12 `staff` (`/admin/staff`)

| Action | Related DB Table(s) | DRF Endpoint | Method | Query / Path Params | Request Body | Expected Response | Auth |
|---|---|---|---|---|---|---|---|
| List staff | `staff` | `/api/v1/staff/` | `GET` | `?search=`, `?role=`, `?gender=`, `?ordering=`, `?page=` | None | Paginated list of staff | `IsAdminUser` |
| Retrieve staff | `staff` | `/api/v1/staff/{id}/` | `GET` | Path: `id` (`staff_id`) | None | Single staff object | `IsAdminUser` |
| Create staff | `staff` | `/api/v1/staff/` | `POST` | None | `staff_name` (req), `gender` (req), `phone` (req, 10 chars, unique), `email` (req, unique), `address` (req), `role` (req), `salary` (req, >0) | `201 Created` object | `IsAdminUser` |
| Full / Partial update | `staff` | `/api/v1/staff/{id}/` | `PUT` / `PATCH` | Path: `id` | Editable fields | `200 OK` updated object | `IsAdminUser` |
| Delete staff | `staff` | `/api/v1/staff/{id}/` | `DELETE` | Path: `id` | None | `204 No Content` | `IsAdminUser` |
