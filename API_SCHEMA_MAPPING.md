# Database Schema to API Endpoint Mapping

This document maps every table, column, constraint, and relationship in the supplied `schem.sql` (`Blood_Bank_Management_System`) to its corresponding Django REST Framework (`/api/v1/`) endpoints.

---

## 1. Entity-Relationship Summary

| Relationship | Cardinality | Foreign Key | Notes |
|---|---|---|---|
| `hospital` → `recipient` | One-to-Many (1:N) | `recipient.hospital_id` → `hospital.hospital_id` | A hospital treats multiple recipients |
| `hospital` → `doctor` | One-to-Many (1:N) | `doctor.hospital_id` → `hospital.hospital_id` | A hospital employs/affiliates multiple doctors |
| `hospital` → `blood_request` | One-to-Many (1:N) | `blood_request.hospital_id` → `hospital.hospital_id` | A hospital submits multiple blood requests |
| `recipient` → `blood_request` | One-to-Many (1:N) | `blood_request.recipient_id` → `recipient.recipient_id` | A recipient can have multiple blood requests |
| `blood_bank` → `blood_stock` | One-to-Many (1:N) | `blood_stock.bank_id` → `blood_bank.bank_id` | A blood bank stores multiple stock batches |
| `blood_bank` → `blood_donation` | One-to-Many (1:N) | `blood_donation.bank_id` → `blood_bank.bank_id` | A blood bank collects multiple donations |
| `blood_bank` → `appointment` | One-to-Many (1:N) | `appointment.bank_id` → `blood_bank.bank_id` | A blood bank hosts multiple donor appointments |
| `donor` → `blood_donation` | One-to-Many (1:N) | `blood_donation.donor_id` → `donor.donor_id` | A donor makes multiple blood donations |
| `donor` → `blood_test` | One-to-Many (1:N) | `blood_test.donor_id` → `donor.donor_id` | A donor has multiple lab screening records |
| `donor` → `appointment` | One-to-Many (1:N) | `appointment.donor_id` → `donor.donor_id` | A donor books multiple appointments |
| `blood_donation` → `blood_test` | One-to-Many (1:N) | `blood_test.donation_id` → `blood_donation.donation_id` | A donation undergoes lab screening |
| `blood_request` → `blood_transaction` | One-to-Many (1:N) | `blood_transaction.request_id` → `blood_request.request_id` | A request can be fulfilled across multiple transactions |
| `blood_stock` → `blood_transaction` | One-to-Many (1:N) | `blood_transaction.stock_id` → `blood_stock.stock_id` | A stock batch can be issued/transferred/discarded across transactions |

---

## 2. Table-by-Table Mapping

### 2.1 `donor`
- **Primary Key**: `donor_id` (`INT`, **NOT** `AUTO_INCREMENT` in `schem.sql`)
- **Columns & Constraints**:
  - `donor_id` (`INT`, PK)
  - `name` (`VARCHAR(100)`, `NOT NULL`)
  - `age` (`INT`, `CHECK (age >= 18)`)
  - `blood_group` (`VARCHAR(10)`, `NOT NULL`)
  - `phone` (`VARCHAR(15)`, `UNIQUE`)
  - `city` (`VARCHAR(50)`, `DEFAULT 'Unknown'`)
  - `email` (`VARCHAR(100)`, `UNIQUE`)
- **Mapped Endpoints**:
  - `GET /api/v1/donors/` (Admin list + search/filter)
  - `GET /api/v1/donors/{id}/` (Admin retrieve)
  - `POST /api/v1/donors/` (Admin create — backend must auto-generate `donor_id` if not provided)
  - `PUT / PATCH /api/v1/donors/{id}/` (Admin update)
  - `DELETE /api/v1/donors/{id}/` (Admin delete; `409` if referenced by `blood_donation`, `blood_test`, `appointment`)
  - `GET /api/v1/donors/{id}/donations/`, `/appointments/`, `/blood-tests/` (Relationship endpoints)
  - `POST /api/v1/auth/donor/login/`, `/api/v1/auth/donor/register/` (Proposed Donor Portal auth)
  - Aggregate count exposed in `GET /api/v1/public/overview/` (`summary.total_donors`) and `GET /api/v1/dashboard/` (`counts.donors`).

### 2.2 `hospital`
- **Primary Key**: `hospital_id` (`INT`, **NOT** `AUTO_INCREMENT` in `schem.sql`)
- **Columns & Constraints**:
  - `hospital_id` (`INT`, PK)
  - `Address` (`TEXT`) — *Note capital `A`*
  - `city` (`VARCHAR(30)`)
  - `phone` (`CHAR(10)`, `UNIQUE`)
  - `register_number` (`INT`)
  - `contact_persson` (`VARCHAR(20)`) — *Note schema spelling `contact_persson`*
- **Mapped Endpoints**:
  - `GET /api/v1/hospitals/`
  - `GET /api/v1/hospitals/{id}/`
  - `POST /api/v1/hospitals/` (Backend must auto-generate `hospital_id` if omitted)
  - `PUT / PATCH /api/v1/hospitals/{id}/`
  - `DELETE /api/v1/hospitals/{id}/` (`409` if referenced by `recipient`, `blood_request`, `doctor`)
  - `GET /api/v1/hospitals/{id}/doctors/`, `/recipients/`, `/blood-requests/`
  - Aggregate count in `GET /api/v1/public/overview/` (`summary.total_hospitals`) and `GET /api/v1/dashboard/` (`counts.hospitals`).

### 2.3 `recipient`
- **Primary Key**: `recipient_id` (`INT`, **NOT** `AUTO_INCREMENT` in `schem.sql`)
- **Foreign Keys**: `hospital_id` → `hospital(hospital_id)`
- **Columns & Constraints**:
  - `recipient_id` (`INT`, PK)
  - `hospital_id` (`INT`, FK)
  - `name` (`VARCHAR(100)`, `NOT NULL`)
  - `age` (`INT`, `CHECK (age >= 0)`)
  - `blood_group` (`VARCHAR(10)`, `NOT NULL`)
  - `phone` (`VARCHAR(15)`, `UNIQUE`)
  - `city` (`VARCHAR(50)`, `DEFAULT 'Unknown'`)
  - `gender` (`VARCHAR(20)`, `NOT NULL`)
- **Mapped Endpoints**:
  - `GET /api/v1/recipients/` (Includes `hospital_address`, `hospital_city`)
  - `GET /api/v1/recipients/{id}/`
  - `POST /api/v1/recipients/` (Backend must auto-generate `recipient_id` if omitted)
  - `PUT / PATCH /api/v1/recipients/{id}/`
  - `DELETE /api/v1/recipients/{id}/` (`409` if referenced by `blood_request`)
  - Aggregate count in `GET /api/v1/dashboard/` (`counts.recipients`).

### 2.4 `blood_bank`
- **Primary Key**: `bank_id` (`INT`, `AUTO_INCREMENT`)
- **Columns & Constraints**:
  - `bank_id` (`INT`, PK, AI)
  - `bank_name` (`VARCHAR(100)`, `NOT NULL`)
  - `address` (`VARCHAR(200)`)
  - `city` (`VARCHAR(50)`)
  - `state` (`VARCHAR(50)`)
  - `phone` (`VARCHAR(15)`)
  - `email` (`VARCHAR(100)`, `UNIQUE`)
- **Mapped Endpoints**:
  - `GET /api/v1/blood-banks/` (Admin)
  - `GET /api/v1/blood-banks/{id}/` (Admin)
  - `POST /api/v1/blood-banks/` (Admin)
  - `PUT / PATCH /api/v1/blood-banks/{id}/` (Admin)
  - `DELETE /api/v1/blood-banks/{id}/` (`409` if referenced by `blood_stock`, `blood_donation`, `appointment`)
  - `GET /api/v1/blood-banks/{id}/stock/`
  - `GET /api/v1/public/overview/` & `GET /api/v1/public/blood-banks/` (Public directory; omits `email` for privacy)

### 2.5 `blood_stock`
- **Primary Key**: `stock_id` (`INT`, `AUTO_INCREMENT`)
- **Foreign Keys**: `bank_id` → `blood_bank(bank_id)`
- **Columns & Constraints**:
  - `stock_id` (`INT`, PK, AI)
  - `bank_id` (`INT`, FK)
  - `blood_group` (`VARCHAR(5)`, `NOT NULL`)
  - `component_type` (`VARCHAR(50)`)
  - `units_available` (`INT`, `DEFAULT 0`)
  - `collection_date` (`DATE`)
  - `expiry_date` (`DATE`)
- **Mapped Endpoints**:
  - `GET /api/v1/blood-stock/` (Includes `bank_name`, `bank_city`, computed `days_to_expiry`)
  - `GET /api/v1/blood-stock/{id}/`
  - `POST /api/v1/blood-stock/`
  - `PUT / PATCH /api/v1/blood-stock/{id}/`
  - `DELETE /api/v1/blood-stock/{id}/` (`409` if referenced by `blood_transaction`)
  - Aggregated in `GET /api/v1/public/overview/` (`bloodInventory`, `summary.total_units`) and `GET /api/v1/dashboard/` (`bloodInventory`, `componentBreakdown`, `expiringStock`, `counts.total_units`, `counts.stock_batches`).

### 2.6 `blood_donation`
- **Primary Key**: `donation_id` (`INT`, `AUTO_INCREMENT`)
- **Foreign Keys**: `donor_id` → `donor(donor_id)`, `bank_id` → `blood_bank(bank_id)`
- **Columns & Constraints**:
  - `donation_id` (`INT`, PK, AI)
  - `donor_id` (`INT`, FK)
  - `bank_id` (`INT`, FK)
  - `donation_date` (`DATE`, `NOT NULL`)
  - `blood_group` (`VARCHAR(3)`, `NOT NULL`)
  - `quantity` (`INT`, `CHECK (quantity < 350)`)
  - `hemoglobin_level` (`INT`, `NOT NULL`)
  - `donation_status` (`SET('pending', 'done')`)
- **Mapped Endpoints**:
  - `GET /api/v1/blood-donations/` (Includes `donor_name`, `bank_name`)
  - `GET /api/v1/blood-donations/{id}/`
  - `POST /api/v1/blood-donations/`
  - `PUT / PATCH /api/v1/blood-donations/{id}/`
  - `DELETE /api/v1/blood-donations/{id}/` (`409` if referenced by `blood_test`)
  - Aggregated in `GET /api/v1/dashboard/` (`counts.donations`, `counts.pending_donations`).

### 2.7 `blood_request`
- **Primary Key**: `request_id` (`INT`, `AUTO_INCREMENT`)
- **Foreign Keys**: `recipient_id` → `recipient(recipient_id)`, `hospital_id` → `hospital(hospital_id)`
- **Columns & Constraints**:
  - `request_id` (`INT`, PK, AI)
  - `recipient_id` (`INT`, FK)
  - `hospital_id` (`INT`, FK)
  - `blood_group` (`ENUM('A+','A-','B+','B-','O+','O-','AB+','AB-')`)
  - `request_date` (`DATE`, `NOT NULL`)
  - `priority` (`ENUM('High','Low')`)
  - `request_status` (`ENUM('Pending','Done')`)
- **Mapped Endpoints**:
  - `GET /api/v1/blood-requests/` (Includes `recipient_name`, `hospital_address`, `hospital_city`)
  - `GET /api/v1/blood-requests/{id}/`
  - `POST /api/v1/blood-requests/`
  - `PUT / PATCH /api/v1/blood-requests/{id}/` (`PATCH` supports quick status toggle from Dashboard)
  - `DELETE /api/v1/blood-requests/{id}/` (`409` if referenced by `blood_transaction`)
  - Aggregated in `GET /api/v1/public/overview/` (`fulfilled_requests`, `pending_requests`) and `GET /api/v1/dashboard/` (`urgentRequests`, `counts.requests`, `counts.pending_requests`, `counts.high_priority_pending`).

### 2.8 `blood_transaction`
- **Primary Key**: `transaction_id` (`INT`, `AUTO_INCREMENT`)
- **Foreign Keys**: `request_id` → `blood_request(request_id)`, `stock_id` → `blood_stock(stock_id)`
- **Columns & Constraints**:
  - `transaction_id` (`INT`, PK, AI)
  - `request_id` (`INT`, FK)
  - `stock_id` (`INT`, FK)
  - `transaction_date` (`DATE`, `NOT NULL`)
  - `units_issued` (`INT`, `NOT NULL`)
  - `transaction_type` (`ENUM('Donation','Issue','Transfer','Return','Discard')`)
  - `status` (`ENUM('Pending','Completed')`)
- **Mapped Endpoints**:
  - `GET /api/v1/blood-transactions/` (Includes `request_blood_group`, `component_type`, `bank_name`)
  - `GET /api/v1/blood-transactions/{id}/`
  - `POST /api/v1/blood-transactions/`
  - `PUT / PATCH /api/v1/blood-transactions/{id}/`
  - `DELETE /api/v1/blood-transactions/{id}/`
  - Aggregated in `GET /api/v1/dashboard/` (`recentTransactions`, `counts.transactions`).

### 2.9 `doctor`
- **Primary Key**: `doctor_id` (`INT`, `AUTO_INCREMENT`)
- **Foreign Keys**: `hospital_id` → `hospital(hospital_id)`
- **Columns & Constraints**:
  - `doctor_id` (`INT`, PK, AI)
  - `doctor_name` (`VARCHAR(100)`, `NOT NULL`)
  - `specilization` (`VARCHAR(100)`, `NOT NULL`, `DEFAULT 'general'`)
  - `hospital_id` (`INT`, FK)
  - `phone` (`VARCHAR(10)`, `NOT NULL`, `UNIQUE`, `CHECK (length(phone) = 10)`)
  - `email` (`VARCHAR(100)`, `NOT NULL`, `UNIQUE`)
  - `experience` (`INT`, `NOT NULL`, `DEFAULT 0`, `CHECK (experience >= 0)`)
  - `licence_number` (`VARCHAR(50)`, `NOT NULL`, `UNIQUE`)
- **Mapped Endpoints**:
  - `GET /api/v1/doctors/` (Includes `hospital_address`, `hospital_city`)
  - `GET /api/v1/doctors/{id}/`
  - `POST /api/v1/doctors/`
  - `PUT / PATCH /api/v1/doctors/{id}/`
  - `DELETE /api/v1/doctors/{id}/`
  - Aggregated in `GET /api/v1/dashboard/` (`counts.doctors`).

### 2.10 `staff`
- **Primary Key**: `staff_id` (`INT`, `AUTO_INCREMENT`)
- **Columns & Constraints**:
  - `staff_id` (`INT`, PK, AI)
  - `staff_name` (`VARCHAR(100)`, `NOT NULL`)
  - `gender` (`VARCHAR(10)`, `NOT NULL`, `CHECK (gender in ('male', 'female', 'other'))`)
  - `phone` (`VARCHAR(10)`, `NOT NULL`, `UNIQUE`, `CHECK (length(phone) = 10)`)
  - `email` (`VARCHAR(100)`, `NOT NULL`, `UNIQUE`)
  - `address` (`VARCHAR(255)`, `NOT NULL`)
  - `role` (`VARCHAR(50)`, `NOT NULL`, `DEFAULT 'helper'`)
  - `salary` (`DECIMAL(10, 2)`, `NOT NULL`, `DEFAULT 15000.00`, `CHECK (salary > 0)`)
- **Mapped Endpoints**:
  - `GET /api/v1/staff/` (Admin only)
  - `GET /api/v1/staff/{id}/` (Admin only)
  - `POST /api/v1/staff/` (Admin only)
  - `PUT / PATCH /api/v1/staff/{id}/` (Admin only)
  - `DELETE /api/v1/staff/{id}/` (Admin only)
  - Aggregated in `GET /api/v1/dashboard/` (`counts.staff`).

### 2.11 `blood_test`
- **Primary Key**: `test_id` (`INT`, `AUTO_INCREMENT`)
- **Foreign Keys**: `donation_id` → `blood_donation(donation_id)`, `donor_id` → `donor(donor_id)`
- **Columns & Constraints**:
  - `test_id` (`INT`, PK, AI)
  - `donation_id` (`INT`, FK)
  - `donor_id` (`INT`, FK)
  - `blood_group` (`VARCHAR(5)`, `NOT NULL`)
  - `HIV_result` (`VARCHAR(20)`, `NOT NULL`)
  - `Hepatitis_result` (`VARCHAR(20)`, `NOT NULL`)
  - `malaria_result` (`VARCHAR(20)`, `NOT NULL`)
  - `test_date` (`DATE`, `NOT NULL`)
- **Mapped Endpoints**:
  - `GET /api/v1/blood-tests/` (Includes `donor_name`)
  - `GET /api/v1/blood-tests/{id}/`
  - `POST /api/v1/blood-tests/`
  - `PUT / PATCH /api/v1/blood-tests/{id}/`
  - `DELETE /api/v1/blood-tests/{id}/`
  - Aggregated in `GET /api/v1/dashboard/` (`flaggedTests`, `counts.blood_tests`, `counts.flagged_tests`).

### 2.12 `appointment`
- **Primary Key**: `appointment_id` (`INT`, `AUTO_INCREMENT`)
- **Foreign Keys**: `donor_id` → `donor(donor_id)`, `bank_id` → `blood_bank(bank_id)`
- **Columns & Constraints**:
  - `appointment_id` (`INT`, PK, AI)
  - `donor_id` (`INT`, FK)
  - `bank_id` (`INT`, FK)
  - `appointment_date` (`DATE`, `NOT NULL`)
  - `appointment_time` (`TIME`, `NOT NULL`)
  - `purpose` (`VARCHAR(100)`, `NOT NULL`)
  - `appointment_status` (`VARCHAR(30)`, `NOT NULL`)
  - `remarks` (`VARCHAR(255)`, nullable)
- **Mapped Endpoints**:
  - `GET /api/v1/appointments/` (Includes `donor_name`, `bank_name`)
  - `GET /api/v1/appointments/{id}/`
  - `POST /api/v1/appointments/`
  - `PUT / PATCH /api/v1/appointments/{id}/`
  - `DELETE /api/v1/appointments/{id}/`
  - Aggregated in `GET /api/v1/dashboard/` (`upcomingAppointments`, `counts.appointments`, `counts.scheduled_appointments`).
