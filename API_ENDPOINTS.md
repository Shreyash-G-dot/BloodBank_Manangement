# API Endpoints Inventory (Django REST Framework `/api/v1/`)

This document defines the complete, DRF-compatible REST API specification for the **HemoPulse Blood Bank Management System**.

**Conventions:**
- **Base URL**: `/api/v1/`
- **Authentication**: JWT Bearer (`Authorization: Bearer <access_token>`)
- **Pagination (Standard List Endpoints)**: `?page=1&page_size=25` returning `{ "count": <int>, "next": <url|null>, "previous": <url|null>, "results": [...] }`
- **Error Format**: `{ "error": "<message>", "details": {...} }`

---

## Module 1: System & Public Portal

### 1.1 Health Check
1. **Endpoint URL**: `/api/v1/health/`
2. **HTTP Method**: `GET`
3. **Purpose**: Verify backend API availability and database connectivity.
4. **Related Database Tables**: System / Database Connection
5. **Required Request Fields**: None
6. **Optional Request Fields**: None
7. **Query Parameters**: None
8. **Expected JSON Response**:
   ```json
   {
     "ok": true,
     "mode": "django",
     "database": "Blood_Bank_Management_System",
     "mysqlConnected": true,
     "error": null,
     "timestamp": "2026-12-14T10:19:47Z"
   }
   ```
9. **Expected Status Codes**: `200 OK`, `503 Service Unavailable`
10. **Authentication & Permissions**: `AllowAny`

### 1.2 Public Portal Overview
1. **Endpoint URL**: `/api/v1/public/overview/`
2. **HTTP Method**: `GET`
3. **Purpose**: Supply live blood group totals, network summary KPIs, and partner blood bank availability for the public landing page (`/`).
4. **Related Database Tables**: `blood_stock`, `blood_bank`, `hospital`, `donor`, `blood_request`
5. **Required Request Fields**: None
6. **Optional Request Fields**: None
7. **Query Parameters**: `blood_group` (optional filter), `city` (optional filter)
8. **Expected JSON Response**:
   ```json
   {
     "fetchedAt": "2026-12-14T10:19:47Z",
     "summary": {
       "total_units": 174,
       "total_banks": 10,
       "total_hospitals": 10,
       "total_donors": 10,
       "fulfilled_requests": 5,
       "pending_requests": 5
     },
     "bloodInventory": [
       {
         "blood_group": "A+",
         "total_units": 42,
         "bank_count": 2,
         "banks": [
           {
             "bank_id": 1,
             "bank_name": "Life Care Blood Bank",
             "city": "Mumbai",
             "component_type": "Whole Blood",
             "units_available": 20
           }
         ]
       }
     ],
     "bloodBanks": [
       {
         "bank_id": 1,
         "bank_name": "Life Care Blood Bank",
         "address": "MG Road",
         "city": "Mumbai",
         "state": "Maharashtra",
         "phone": "9876543210",
         "available_groups": ["A+"],
         "total_units": 20
       }
     ]
   }
   ```
9. **Expected Status Codes**: `200 OK`, `500 Internal Server Error`
10. **Authentication & Permissions**: `AllowAny` (Internal `blood_bank.email` omitted from public payload)

### 1.3 Public Blood Banks Directory (Proposed)
1. **Endpoint URL**: `/api/v1/public/blood-banks/`
2. **HTTP Method**: `GET`
3. **Purpose**: Paginated, filterable public directory of partner blood banks with available blood groups.
4. **Related Database Tables**: `blood_bank`, `blood_stock`
5. **Required Request Fields**: None
6. **Optional Request Fields**: None
7. **Query Parameters**: `search`, `city`, `blood_group`, `page`, `page_size`
8. **Expected JSON Response**: Paginated list of public `blood_bank` objects (`bank_id`, `bank_name`, `address`, `city`, `state`, `phone`, `available_groups`, `total_units`).
9. **Expected Status Codes**: `200 OK`
10. **Authentication & Permissions**: `AllowAny`

---

## Module 2: Authentication & Session Management

### 2.1 Admin Login
1. **Endpoint URL**: `/api/v1/auth/login/`
2. **HTTP Method**: `POST`
3. **Purpose**: Authenticate administrator credentials and issue access/refresh tokens.
4. **Related Database Tables**: Django `auth_user`
5. **Required Request Fields**: `username` (string), `password` (string)
6. **Optional Request Fields**: None
7. **Query Parameters**: None
8. **Expected JSON Response**:
   ```json
   {
     "access": "<jwt_access_token>",
     "refresh": "<jwt_refresh_token>",
     "user": {
       "id": 1,
       "username": "admin",
       "role": "admin"
     },
     "expiresAt": "2026-12-14T18:19:47Z"
   }
   ```
9. **Expected Status Codes**: `200 OK`, `400 Bad Request`, `401 Unauthorized`
10. **Authentication & Permissions**: `AllowAny`

### 2.2 Current Authenticated User
1. **Endpoint URL**: `/api/v1/auth/me/`
2. **HTTP Method**: `GET`
3. **Purpose**: Validate active bearer token and return current user profile.
4. **Related Database Tables**: Django `auth_user`
5. **Required Request Fields**: None
6. **Optional Request Fields**: None
7. **Query Parameters**: None
8. **Expected JSON Response**:
   ```json
   {
     "authenticated": true,
     "user": {
       "id": 1,
       "username": "admin",
       "role": "admin"
     },
     "expiresAt": "2026-12-14T18:19:47Z"
   }
   ```
9. **Expected Status Codes**: `200 OK`, `401 Unauthorized`
10. **Authentication & Permissions**: `IsAuthenticated`

### 2.3 Logout
1. **Endpoint URL**: `/api/v1/auth/logout/`
2. **HTTP Method**: `POST`
3. **Purpose**: Revoke/blacklist refresh or session token.
4. **Related Database Tables**: Token blacklist table
5. **Required Request Fields**: None
6. **Optional Request Fields**: `refresh` (string)
7. **Query Parameters**: None
8. **Expected JSON Response**: `{ "ok": true }`
9. **Expected Status Codes**: `200 OK`, `400 Bad Request`
10. **Authentication & Permissions**: `IsAuthenticated`

### 2.4 Token Refresh (Proposed)
1. **Endpoint URL**: `/api/v1/auth/token/refresh/`
2. **HTTP Method**: `POST`
3. **Purpose**: Exchange a valid refresh token for a new access token.
4. **Related Database Tables**: Django `auth_user` / JWT
5. **Required Request Fields**: `refresh` (string)
6. **Optional Request Fields**: None
7. **Query Parameters**: None
8. **Expected JSON Response**: `{ "access": "<new_jwt_access_token>" }`
9. **Expected Status Codes**: `200 OK`, `401 Unauthorized`
10. **Authentication & Permissions**: `AllowAny` (valid refresh token required)

### 2.5 Donor / Customer Login (Proposed)
1. **Endpoint URL**: `/api/v1/auth/donor/login/`
2. **HTTP Method**: `POST`
3. **Purpose**: Authenticate donor/customer portal users (`CustomerLoginView` and `PublicPortalView`).
4. **Related Database Tables**: `donor`, Django `auth_user`
5. **Required Request Fields**: `email` (string, email or phone), `password` (string)
6. **Optional Request Fields**: None
7. **Query Parameters**: None
8. **Expected JSON Response**:
   ```json
   {
     "access": "<jwt_access_token>",
     "refresh": "<jwt_refresh_token>",
     "user": {
       "donor_id": 1,
       "name": "Rohi Sharma",
       "email": "rohi@gmail.com",
       "blood_group": "A+",
       "role": "donor"
     }
   }
   ```
9. **Expected Status Codes**: `200 OK`, `400 Bad Request`, `401 Unauthorized`
10. **Authentication & Permissions**: `AllowAny`

### 2.6 Donor / Customer Registration (Proposed)
1. **Endpoint URL**: `/api/v1/auth/donor/register/`
2. **HTTP Method**: `POST`
3. **Purpose**: Register a new donor account linked to the `donor` table.
4. **Related Database Tables**: `donor`, Django `auth_user`
5. **Required Request Fields**: `name`, `age` (>=18), `blood_group`, `phone`, `email`, `password`
6. **Optional Request Fields**: `city` (default `'Unknown'`)
7. **Query Parameters**: None
8. **Expected JSON Response**: `201 Created` with `access`, `refresh`, and `user` object.
9. **Expected Status Codes**: `201 Created`, `400 Bad Request`, `409 Conflict`
10. **Authentication & Permissions**: `AllowAny`

---

## Module 3: Admin Dashboard & Analytics

### 3.1 Live Operations Dashboard
1. **Endpoint URL**: `/api/v1/dashboard/`
2. **HTTP Method**: `GET`
3. **Purpose**: Aggregate KPIs, blood inventory by group and component, expiring stock, urgent requests, recent transactions, upcoming appointments, and flagged lab tests.
4. **Related Database Tables**: All 12 tables (`donor`, `hospital`, `recipient`, `blood_bank`, `blood_stock`, `blood_donation`, `blood_request`, `blood_transaction`, `doctor`, `staff`, `blood_test`, `appointment`)
5. **Required Request Fields**: None
6. **Optional Request Fields**: None
7. **Query Parameters**: `expiring_limit` (default 8), `requests_limit` (default 8), `transactions_limit` (default 8), `appointments_limit` (default 6)
8. **Expected JSON Response**:
   ```json
   {
     "fetchedAt": "2026-12-14T10:19:47Z",
     "counts": {
       "donors": 10, "hospitals": 10, "recipients": 10, "blood_banks": 10,
       "total_units": 174, "stock_batches": 10, "donations": 10, "pending_donations": 3,
       "requests": 10, "pending_requests": 5, "high_priority_pending": 1,
       "transactions": 11, "doctors": 10, "staff": 10,
       "blood_tests": 10, "flagged_tests": 2, "appointments": 10, "scheduled_appointments": 7
     },
     "bloodInventory": [ { "blood_group": "A+", "total_units": 42, "batch_count": 2 } ],
     "componentBreakdown": [ { "component_type": "Whole Blood", "total_units": 91 } ],
     "expiringStock": [ { "stock_id": 3, "bank_name": "City Blood Bank", "days_to_expiry": 3 } ],
     "urgentRequests": [ { "request_id": 1, "recipient_name": "Bhagyesh Bachhav", "priority": "High", "request_status": "Pending" } ],
     "recentTransactions": [ { "transaction_id": 11, "request_blood_group": "A+", "component_type": "Plasma", "bank_name": "Care Blood Bank" } ],
     "upcomingAppointments": [ { "appointment_id": 1, "donor_name": "Rohi Sharma", "bank_name": "Life Care Blood Bank" } ],
     "flaggedTests": [ { "test_id": 6, "donor_name": "Akash Kulkarni", "Hepatitis_result": "Positive" } ]
   }
   ```
9. **Expected Status Codes**: `200 OK`, `401 Unauthorized`, `403 Forbidden`
10. **Authentication & Permissions**: `IsAuthenticated` + `IsAdminUser`

---

## Module 4: Core Entity CRUD Endpoints (DRF ViewSets)

All 12 database entities follow standard DRF `ModelViewSet` conventions. Below are the exact specifications for each resource.

### 4.1 Donors (`/api/v1/donors/`)
- **Related Tables**: `donor`
- **Endpoints**:
  - `GET /api/v1/donors/` — List donors (`?search=`, `?blood_group=`, `?city=`, `?ordering=donor_id|-donor_id|name|age`, `?page=`, `?page_size=`)
  - `GET /api/v1/donors/{id}/` — Retrieve single donor by `donor_id`
  - `POST /api/v1/donors/` — Create donor
  - `PUT /api/v1/donors/{id}/` — Full update donor
  - `PATCH /api/v1/donors/{id}/` — Partial update donor
  - `DELETE /api/v1/donors/{id}/` — Delete donor
- **Required Fields (`POST`/`PUT`)**: `name` (str, <=100), `age` (int, >=18), `blood_group` (str, <=10), `phone` (str, <=15, unique), `email` (email, <=100, unique)
- **Optional Fields**: `city` (str, <=50, default `'Unknown'`), `donor_id` (int; backend should auto-assign if omitted)
- **Expected JSON Response (Item)**:
  ```json
  { "donor_id": 1, "name": "Rohi Sharma", "age": 22, "blood_group": "A+", "phone": "9876543210", "city": "Mumbai", "email": "rohi@gmail.com" }
  ```
- **Status Codes**: `200 OK`, `201 Created`, `204 No Content`, `400 Bad Request`, `401 Unauthorized`, `404 Not Found`, `409 Conflict` (duplicate phone/email or FK reference on delete)
- **Auth & Permissions**: `IsAdminUser`

### 4.2 Hospitals (`/api/v1/hospitals/`)
- **Related Tables**: `hospital`
- **Endpoints**: `GET`, `POST` on `/api/v1/hospitals/`; `GET`, `PUT`, `PATCH`, `DELETE` on `/api/v1/hospitals/{id}/`
- **Required Fields (`POST`/`PUT`)**: `Address` (str), `city` (str, <=30), `phone` (str, <=10, unique), `register_number` (int), `contact_persson` (str, <=20)
- **Optional Fields**: `hospital_id` (int; backend auto-assign if omitted)
- **Query Parameters**: `search`, `city`, `ordering`, `page`, `page_size`
- **Expected JSON Response (Item)**:
  ```json
  { "hospital_id": 1, "Address": "Ab", "city": "Mumbai", "phone": "111222233", "register_number": 2, "contact_persson": "79606905" }
  ```
- **Status Codes**: `200`, `201`, `204`, `400`, `401`, `404`, `409`
- **Auth & Permissions**: `IsAdminUser`

### 4.3 Recipients (`/api/v1/recipients/`)
- **Related Tables**: `recipient`, `hospital`
- **Endpoints**: `GET`, `POST` on `/api/v1/recipients/`; `GET`, `PUT`, `PATCH`, `DELETE` on `/api/v1/recipients/{id}/`
- **Required Fields (`POST`/`PUT`)**: `hospital_id` (FK -> `hospital`), `name` (str, <=100), `age` (int, >=0), `blood_group` (str, <=10), `phone` (str, <=15, unique), `gender` (str, <=20)
- **Optional Fields**: `city` (str, <=50, default `'Unknown'`), `recipient_id` (int; auto-assign if omitted)
- **Query Parameters**: `search`, `blood_group`, `hospital_id`, `city`, `gender`, `ordering`, `page`, `page_size`
- **Expected JSON Response (Item)**:
  ```json
  { "recipient_id": 1, "hospital_id": 1, "hospital_address": "Ab", "hospital_city": "Mumbai", "name": "Bhagyesh Bachhav", "age": 19, "blood_group": "O+", "phone": "8668962961", "city": "Ambernath", "gender": "Male" }
  ```
- **Status Codes**: `200`, `201`, `204`, `400`, `401`, `404`, `409`
- **Auth & Permissions**: `IsAdminUser`

### 4.4 Blood Banks (`/api/v1/blood-banks/`)
- **Related Tables**: `blood_bank`
- **Endpoints**: `GET`, `POST` on `/api/v1/blood-banks/`; `GET`, `PUT`, `PATCH`, `DELETE` on `/api/v1/blood-banks/{id}/`
- **Required Fields (`POST`/`PUT`)**: `bank_name` (str, <=100), `address` (str, <=200), `city` (str, <=50), `phone` (str, <=15), `email` (email, <=100, unique)
- **Optional Fields**: `state` (str, <=50, default `'Maharashtra'`)
- **Query Parameters**: `search`, `city`, `state`, `ordering`, `page`, `page_size`
- **Expected JSON Response (Item)**:
  ```json
  { "bank_id": 1, "bank_name": "Life Care Blood Bank", "address": "MG Road", "city": "Mumbai", "state": "Maharashtra", "phone": "9876543210", "email": "lifecare@gmail.com" }
  ```
- **Status Codes**: `200`, `201`, `204`, `400`, `401`, `404`, `409`
- **Auth & Permissions**: `IsAdminUser`

### 4.5 Blood Stock (`/api/v1/blood-stock/`)
- **Related Tables**: `blood_stock`, `blood_bank`
- **Endpoints**: `GET`, `POST` on `/api/v1/blood-stock/`; `GET`, `PUT`, `PATCH`, `DELETE` on `/api/v1/blood-stock/{id}/`
- **Required Fields (`POST`/`PUT`)**: `bank_id` (FK -> `blood_bank`), `blood_group` (str, <=5), `component_type` (str, <=50), `units_available` (int, >=0), `collection_date` (date `YYYY-MM-DD`), `expiry_date` (date `YYYY-MM-DD`, >= `collection_date`)
- **Optional Fields**: None (`stock_id` is auto-increment)
- **Query Parameters**: `search`, `blood_group`, `component_type`, `bank_id`, `expiring_within_days`, `ordering`, `page`, `page_size`
- **Expected JSON Response (Item)**:
  ```json
  { "stock_id": 1, "bank_id": 1, "bank_name": "Life Care Blood Bank", "bank_city": "Mumbai", "blood_group": "A+", "component_type": "Whole Blood", "units_available": 20, "collection_date": "2026-11-01", "expiry_date": "2026-12-13", "days_to_expiry": -1 }
  ```
- **Status Codes**: `200`, `201`, `204`, `400`, `401`, `404`, `409`
- **Auth & Permissions**: `IsAdminUser`

### 4.6 Blood Donations (`/api/v1/blood-donations/`)
- **Related Tables**: `blood_donation`, `donor`, `blood_bank`
- **Endpoints**: `GET`, `POST` on `/api/v1/blood-donations/`; `GET`, `PUT`, `PATCH`, `DELETE` on `/api/v1/blood-donations/{id}/`
- **Required Fields (`POST`/`PUT`)**: `donor_id` (FK -> `donor`), `bank_id` (FK -> `blood_bank`), `donation_date` (date), `blood_group` (str, <=3), `quantity` (int, `< 350`), `hemoglobin_level` (int), `donation_status` (`'pending'` | `'done'`)
- **Optional Fields**: None
- **Query Parameters**: `search`, `blood_group`, `donation_status`, `donor_id`, `bank_id`, `ordering`, `page`, `page_size`
- **Expected JSON Response (Item)**:
  ```json
  { "donation_id": 1, "donor_id": 1, "donor_name": "Rohi Sharma", "bank_id": 1, "bank_name": "Life Care Blood Bank", "donation_date": "2026-01-10", "blood_group": "A+", "quantity": 250, "hemoglobin_level": 14, "donation_status": "done" }
  ```
- **Status Codes**: `200`, `201`, `204`, `400`, `401`, `404`, `409`
- **Auth & Permissions**: `IsAdminUser`

### 4.7 Blood Requests (`/api/v1/blood-requests/`)
- **Related Tables**: `blood_request`, `recipient`, `hospital`
- **Endpoints**: `GET`, `POST` on `/api/v1/blood-requests/`; `GET`, `PUT`, `PATCH`, `DELETE` on `/api/v1/blood-requests/{id}/`
- **Custom Action (Recommended)**: `PATCH /api/v1/blood-requests/{id}/` with `{ "request_status": "Done" }` (used by `AdminRequestsTable` quick toggle)
- **Required Fields (`POST`/`PUT`)**: `recipient_id` (FK -> `recipient`), `hospital_id` (FK -> `hospital`), `blood_group` (enum), `request_date` (date), `priority` (`'High'` | `'Low'`), `request_status` (`'Pending'` | `'Done'`)
- **Optional Fields**: None
- **Query Parameters**: `search`, `blood_group`, `priority`, `request_status`, `hospital_id`, `recipient_id`, `ordering`, `page`, `page_size`
- **Expected JSON Response (Item)**:
  ```json
  { "request_id": 1, "recipient_id": 1, "recipient_name": "Bhagyesh Bachhav", "hospital_id": 1, "hospital_address": "Ab", "hospital_city": "Mumbai", "blood_group": "A+", "request_date": "2026-02-01", "priority": "High", "request_status": "Pending" }
  ```
- **Status Codes**: `200`, `201`, `204`, `400`, `401`, `404`, `409`
- **Auth & Permissions**: `IsAdminUser`

### 4.8 Blood Transactions (`/api/v1/blood-transactions/`)
- **Related Tables**: `blood_transaction`, `blood_request`, `blood_stock`, `blood_bank`
- **Endpoints**: `GET`, `POST` on `/api/v1/blood-transactions/`; `GET`, `PUT`, `PATCH`, `DELETE` on `/api/v1/blood-transactions/{id}/`
- **Required Fields (`POST`/`PUT`)**: `request_id` (FK -> `blood_request`), `stock_id` (FK -> `blood_stock`), `transaction_date` (date), `units_issued` (int, >=1), `transaction_type` (`'Donation'`|`'Issue'`|`'Transfer'`|`'Return'`|`'Discard'`), `status` (`'Pending'`|`'Completed'`)
- **Optional Fields**: None
- **Query Parameters**: `search`, `transaction_type`, `status`, `request_id`, `stock_id`, `ordering`, `page`, `page_size`
- **Expected JSON Response (Item)**:
  ```json
  { "transaction_id": 1, "request_id": 1, "request_blood_group": "A+", "stock_id": 1, "component_type": "Whole Blood", "bank_name": "Life Care Blood Bank", "transaction_date": "2026-03-31", "units_issued": 2, "transaction_type": "Donation", "status": "Completed" }
  ```
- **Status Codes**: `200`, `201`, `204`, `400`, `401`, `404`
- **Auth & Permissions**: `IsAdminUser`

### 4.9 Blood Tests / Lab Screening (`/api/v1/blood-tests/`)
- **Related Tables**: `blood_test`, `blood_donation`, `donor`
- **Endpoints**: `GET`, `POST` on `/api/v1/blood-tests/`; `GET`, `PUT`, `PATCH`, `DELETE` on `/api/v1/blood-tests/{id}/`
- **Required Fields (`POST`/`PUT`)**: `donation_id` (FK -> `blood_donation`), `donor_id` (FK -> `donor`), `blood_group` (str, <=5), `HIV_result` (`'Negative'`|`'Positive'`), `Hepatitis_result` (`'Negative'`|`'Positive'`), `malaria_result` (`'Negative'`|`'Positive'`), `test_date` (date)
- **Optional Fields**: None
- **Query Parameters**: `search`, `blood_group`, `HIV_result`, `Hepatitis_result`, `malaria_result`, `flagged` (boolean), `ordering`, `page`, `page_size`
- **Expected JSON Response (Item)**:
  ```json
  { "test_id": 1, "donation_id": 1, "donor_id": 1, "donor_name": "Rohi Sharma", "blood_group": "A+", "HIV_result": "Negative", "Hepatitis_result": "Negative", "malaria_result": "Negative", "test_date": "2026-10-01" }
  ```
- **Status Codes**: `200`, `201`, `204`, `400`, `401`, `404`
- **Auth & Permissions**: `IsAdminUser`

### 4.10 Appointments (`/api/v1/appointments/`)
- **Related Tables**: `appointment`, `donor`, `blood_bank`
- **Endpoints**: `GET`, `POST` on `/api/v1/appointments/`; `GET`, `PUT`, `PATCH`, `DELETE` on `/api/v1/appointments/{id}/`
- **Required Fields (`POST`/`PUT`)**: `donor_id` (FK -> `donor`), `bank_id` (FK -> `blood_bank`), `appointment_date` (date), `appointment_time` (time `HH:MM:SS`), `purpose` (str, <=100), `appointment_status` (`'Scheduled'`|`'Completed'`|`'Cancelled'`)
- **Optional Fields**: `remarks` (str, <=255, nullable)
- **Query Parameters**: `search`, `appointment_status`, `purpose`, `donor_id`, `bank_id`, `appointment_date`, `ordering`, `page`, `page_size`
- **Expected JSON Response (Item)**:
  ```json
  { "appointment_id": 1, "donor_id": 1, "donor_name": "Rohi Sharma", "bank_id": 1, "bank_name": "Life Care Blood Bank", "appointment_date": "2026-12-01", "appointment_time": "09:00:00", "purpose": "Blood Donation", "appointment_status": "Scheduled", "remarks": "First time donor" }
  ```
- **Status Codes**: `200`, `201`, `204`, `400`, `401`, `404`
- **Auth & Permissions**: `IsAdminUser` (or `IsAuthenticated` scoped to own `donor_id` for Donor Portal)

### 4.11 Doctors (`/api/v1/doctors/`)
- **Related Tables**: `doctor`, `hospital`
- **Endpoints**: `GET`, `POST` on `/api/v1/doctors/`; `GET`, `PUT`, `PATCH`, `DELETE` on `/api/v1/doctors/{id}/`
- **Required Fields (`POST`/`PUT`)**: `doctor_name` (str, <=100), `specilization` (str, <=100), `hospital_id` (FK -> `hospital`), `phone` (str, exact 10 digits, unique), `email` (email, <=100, unique), `experience` (int, >=0), `licence_number` (str, <=50, unique)
- **Optional Fields**: None
- **Query Parameters**: `search`, `hospital_id`, `specilization`, `ordering`, `page`, `page_size`
- **Expected JSON Response (Item)**:
  ```json
  { "doctor_id": 1, "doctor_name": "Dr. Rajesh Mehta", "specilization": "Cardiology", "hospital_id": 1, "hospital_address": "Ab", "hospital_city": "Mumbai", "phone": "9876501001", "email": "rajesh.mehta@example.com", "experience": 15, "licence_number": "MH-LIC-1001" }
  ```
- **Status Codes**: `200`, `201`, `204`, `400`, `401`, `404`, `409`
- **Auth & Permissions**: `IsAdminUser`

### 4.12 Staff (`/api/v1/staff/`)
- **Related Tables**: `staff`
- **Endpoints**: `GET`, `POST` on `/api/v1/staff/`; `GET`, `PUT`, `PATCH`, `DELETE` on `/api/v1/staff/{id}/`
- **Required Fields (`POST`/`PUT`)**: `staff_name` (str, <=100), `gender` (`'male'`|`'female'`|`'other'`), `phone` (str, exact 10 digits, unique), `email` (email, <=100, unique), `address` (str, <=255), `role` (str, <=50), `salary` (decimal, >0)
- **Optional Fields**: None
- **Query Parameters**: `search`, `role`, `gender`, `ordering`, `page`, `page_size`
- **Expected JSON Response (Item)**:
  ```json
  { "staff_id": 1, "staff_name": "Ramesh Yadav", "gender": "Male", "phone": "9123401001", "email": "ramesh.yadav@example.com", "address": "Vashi, Navi Mumbai", "role": "Helper", "salary": "15000.00" }
  ```
- **Status Codes**: `200`, `201`, `204`, `400`, `401`, `404`, `409`
- **Auth & Permissions**: `IsAdminUser` (contains sensitive `salary` and personal `address`; never expose publicly)

---

## Module 5: Relationship & Lookup Endpoints (Recommended for DRF)

These endpoints prevent `RecordModal.jsx` from downloading full tables just to populate `<select>` dropdowns and enable nested relational views:
- `GET /api/v1/hospitals/{id}/doctors/` — Doctors affiliated with a hospital (`doctor.hospital_id`)
- `GET /api/v1/hospitals/{id}/recipients/` — Recipients at a hospital (`recipient.hospital_id`)
- `GET /api/v1/hospitals/{id}/blood-requests/` — Blood requests from a hospital (`blood_request.hospital_id`)
- `GET /api/v1/blood-banks/{id}/stock/` — Stock batches at a blood bank (`blood_stock.bank_id`)
- `GET /api/v1/donors/{id}/donations/` — Donations by a donor (`blood_donation.donor_id`)
- `GET /api/v1/donors/{id}/appointments/` — Appointments for a donor (`appointment.donor_id`)
- `GET /api/v1/donors/{id}/blood-tests/` — Lab screening history for a donor (`blood_test.donor_id`)
