# Barangay 532 Management System & Public Portal

A full-stack MERN web application that digitizes front-desk work at a barangay hall. Applicants can submit educational, financial, and medical assistance requests online and check application status using a reference number. Authorized staff manage the assistance queue, slots, schedule, resident records, official certificates, and the blotter logbook from a role-based, mobile-friendly dashboard.

> **Data privacy:** This repository and its screenshots must use fictional sample data only. The live system handles actual barangay operations, so real applicant and resident records belong only in the private backend database. Never commit, publish, or screenshot real records, staff credentials, tokens, or environment values.

## Table of Contents

- [Live System](#live-system)
- [Goals](#goals)
- [Core Features](#core-features)
- [User Roles](#user-roles)
- [Screenshots](#screenshots)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Local Installation & Setup](#local-installation--setup)
- [Printing Official Documents](#printing-official-documents)
- [Deployment](#deployment)
- [Security & Data Privacy](#security--data-privacy)
- [Roadmap](#roadmap)
- [What This Project Demonstrates](#what-this-project-demonstrates)
- [Author](#author)

## Live System

| Part | Link |
| --- | --- |
| Public Portal | https://brgy-532-system.vercel.app/ |
| Backend API Base | https://brgy-532-backend.onrender.com/api |

Applicants can use the public portal to submit an assistance application and check application status using their reference number. Assistance types include educational, financial, and medical assistance, subject to available slots and the schedule set by the Secretary.

The Secretary Panel is restricted to authorized barangay staff accounts. No public demo account is provided, and staff credentials must not be shared or published.

The first backend request may take longer while the backend service wakes up.

## Goals

- Replace handwritten logbooks and manual scheduling with searchable digital records.
- Give applicants a clear way to submit public assistance requests online.
- Help staff manage slots, schedules, and application queues consistently.
- Produce official documents that print correctly on short and folio paper.
- Separate public access from staff-only records and actions.

## Core Features

### Access control

- The public portal requires no account for assistance application submission and reference number tracking.
- Staff functions require login and role-based authorization.
- The Secretary Panel includes assistance slot settings, schedule settings, and staff account creation.

### Public assistance queue

- Supports **Educational**, **Medical**, and **Financial** assistance applications.
- The Secretary sets slot limits and available schedule options for each assistance type.
- The public form validates required fields and Philippine mobile number format, and records applicant consent.
- The backend checks duplicate submissions and slot availability during submission.
- Residency is self-declared online and verified by staff in person with identity and supporting documents before approval or release.
- Reference tracking returns limited status information only, not the full application record.
- Staff review applications in the queue, update application status, and archive completed or rejected records.

### Resident records

- Authorized staff maintain resident records, including create, search, update, and delete functions.

### Official document generation

- Custom print layouts hide the interface and set physical paper margins for **Short (8.5" x 11")** and **Folio (8.5" x 13")** paper.
- Used for certificates and blotter reports.

### Barangay blotter logbook

- Incident tracking with status workflows: **Recorded**, **Settled**, and **Endorsed to Lupon**.
- Closed blotter records can be archived separately from the active list.

### Mobile-first design

- Responsive layouts, horizontally scrollable data tables, and touch-friendly confirmation dialogs for phone and desktop use.

## User Roles

| Role | Access |
| --- | --- |
| **Public Applicant** | No account required. Can submit an assistance application and track limited status information using a reference number. |
| **General Staff** | Can view the assistance queue and archives, update application status, archive or unarchive applications, view resident records, create or update resident records, and view blotter records and archives. |
| **Secretary** | Manages system data. Has staff processing access, updates assistance slots and schedule settings, lists and creates staff accounts, deletes resident records, and creates or updates blotter records. |
| **Captain** | Oversees and approves. Can view the assistance queue, archives, resident records, and blotter records, and can update assistance application status for approval or rejection. Cannot change settings, manage staff accounts, edit or delete resident records, archive applications, or manage blotter records. |

Access is enforced by protected backend routes with role checks, not only by hiding interface sections. The staff account management section is shown only to the Secretary role.

**Endorsed to Lupon** is a blotter workflow status, not a current login role.

## Screenshots

All screenshots use fictional sample data created for documentation. They do not show real applicant, resident, blotter, or certificate records, staff accounts, credentials, tokens, or environment values.

| Public portal | Assistance queue |
| :---: | :---: |
| ![Public portal home page with fictional sample data](./assets/public-portal.png) | ![Assistance queue with fictional sample applications, slots, and batches](./assets/queue.png) |

| Secretary panel | Certificate print preview |
| :---: | :---: |
| ![Secretary panel dashboard with fictional sample data](./assets/admin.png) | ![Certificate print preview on folio paper with fictional sample data](./assets/certificate.png) |

| Blotter logbook | Mobile view |
| :---: | :---: |
| ![Blotter logbook with fictional sample cases and status labels](./assets/blotter.png) | ![Mobile dashboard view with fictional sample data](./assets/mobile.png) |

## Tech Stack

| Layer | Technologies |
| --- | --- |
| Frontend | React, Vite, React Router, Tailwind CSS, SweetAlert2, React Hot Toast, Lucide React |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas with Mongoose |
| Authentication and Security | JSON Web Tokens (JWT), bcryptjs, Helmet, CORS, express-rate-limit |
| Configuration | dotenv |
| Deployment | Vercel for the frontend, Render for the backend |

## Project Structure

```text
brgy-532-system/
|-- assets/     # README screenshots using fictional sample data
|-- backend/    # Express API: models, routes, middleware, authentication
|-- frontend/   # React and Vite: public portal and staff panel
`-- README.md

## Local Installation & Setup

### Prerequisites

- Node.js LTS and npm
- Git
- A MongoDB Atlas database for development, separate from production

### 1. Clone the repository

```bash
git clone https://github.com/MonDev883/brgy-532-system.git
cd brgy-532-system
```

### 2. Backend

```bash
cd backend
npm install
```

Create your local backend environment file from the example:

```powershell
Copy-Item .env.example .env
```

On macOS or Linux, use `cp .env.example .env`.

Edit `backend/.env` and replace every placeholder with local development values:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=a_long_random_secret
CLIENT_URL=http://localhost:5173
SEED_ADMIN_USERNAME=your_local_secretary_username
SEED_ADMIN_PASSWORD=use_a_long_unique_local_password
```

| Variable | Description |
| --- | --- |
| `PORT` | Port the API runs on |
| `MONGO_URI` | MongoDB connection string for the development database |
| `JWT_SECRET` | Secret used to sign login tokens. Use a long random value |
| `CLIENT_URL` | Website address allowed to call the API through CORS |
| `SEED_ADMIN_USERNAME` | Username for the first local Secretary account |
| `SEED_ADMIN_PASSWORD` | Password for the first local Secretary account. Use at least 12 characters |

For a fresh local database only, create the first Secretary account:

```bash
node seedAdmin.js
```

After the seed succeeds, remove `SEED_ADMIN_PASSWORD` from `backend/.env`. Do not run the seed against the production database, and do not keep seed credentials set in production hosting environment variables.

Start the backend:

```bash
npm run dev
```

The API runs at `http://localhost:5000` by default.

### 3. Frontend

Open a second terminal from the project root:

```bash
cd frontend
npm install
```

Create your local frontend environment file from the example:

```powershell
Copy-Item .env.example .env
```

On macOS or Linux, use `cp .env.example .env`.

The default local value is:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Open `http://localhost:5173`.

Additional staff accounts are created by the Secretary role inside the staff panel after login.

Never commit real `.env` files. Commit only `.env.example` files with placeholder values.

## Printing Official Documents

1. Open the certificate or blotter report from the staff panel and click **Print**.
2. Choose the paper size that matches the layout: **Short (8.5" x 11")** or **Folio (8.5" x 13")**.
3. Set **Margins** to Default and **Scale** to 100%.
4. Turn on **Background graphics** if the document has colored parts.
5. Check names, dates, reference or case details, and the full print preview before printing on official paper.

Settings can differ slightly between browsers and printers, so do a test print first. Do not use real resident, applicant, or blotter records for documentation screenshots or sample printouts.

## Deployment

| Part | Host | Setup |
| --- | --- | --- |
| Backend | Render | Root directory `backend`, build command `npm install`, start command `npm start`, and production environment variables set in Render |
| Frontend | Vercel | Root directory `frontend`, with `VITE_API_URL` set to the backend address followed by `/api` |
| Database | MongoDB Atlas | Use a database user with only the permissions the app needs and a strong unique password |

Production environment variable names:

| Host | Variables |
| --- | --- |
| Render | `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL` |
| Vercel | `VITE_API_URL` |

Set `CLIENT_URL` on Render to the deployed frontend address. Because `VITE_API_URL` is built into the frontend, redeploy the frontend after changing it. The frontend includes `vercel.json` so page refreshes rewrite to `/index.html` for client-side routing.

Do not set `SEED_ADMIN_PASSWORD` in production after initial setup. Production secrets belong only in hosting environment settings, never in the repository.

## Security & Data Privacy

- Passwords are hashed with bcryptjs and never stored as plain text.
- Login uses signed JWTs, and role access is checked on protected backend routes.
- Secretary manages system data, while Captain access is limited to oversight and assistance status approval or rejection.
- Staff data routes require authentication. Public tracking returns limited status information only, and archived applications are not shown through public tracking.
- Public slot counts expose counts only, not applicant records.
- Rate limiting is applied to login, public application submission, and public tracking.
- Helmet and CORS are enabled on the backend, with the allowed frontend origin configured through `CLIENT_URL`.
- Production secrets belong in hosting environment variables. The repository includes only `.env.example` files with placeholder values.
- This repository and its screenshots use fictional sample data only. Real applicant, resident, blotter, and certificate records belong only in the private backend database.
- Barangay records, especially blotter entries, are personal data covered by the Data Privacy Act of 2012 (RA 10173). Before real use, the barangay should confirm its obligations with the municipal or city office, limit access to those who need it, and keep regular backups.

## Roadmap

- Holiday schedule blocking for closed dates
- Atomic slot reservation to prevent race conditions when the last slot is taken concurrently
- Reduced backend cold start impact and clearer loading states during wake-up
- Staff account password change, disable, and delete flows in the panel
- Database-backed account checks so deleted or disabled staff accounts lose access immediately
- Activity log of who changed what
- Automatic backups and a restore tool
- SMS and email notifications for queue confirmations
- QR codes to verify printed certificates
- Reports and monthly summaries
- Automated tests for authorization, slot counting, and public tracking privacy

## What This Project Demonstrates

- Role-based access control with JWT authentication and server-side authorization checks
- A public application flow with limited tracking information and privacy-aware responses
- Slot and schedule management for barangay assistance programs
- A REST API built with Express, MongoDB Atlas, and Mongoose
- Rate limiting for login, public submission, and public tracking endpoints
- Print-ready certificate and blotter layouts with CSS print media queries
- Responsive, touch-friendly interfaces for residents and staff
- Full-stack deployment with Vercel, Render, and MongoDB Atlas
- Data privacy practices for fictional documentation data and private production records

## Author

Raymond Cardel Mancera  
GitHub: [@MonDev883](https://github.com/MonDev883)