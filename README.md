# Barangay 532 Management System & Public Portal

![React](https://img.shields.io/badge/React-20232A?logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB_Atlas-47A248?logo=mongodb&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?logo=tailwindcss&logoColor=white)

A full-stack MERN web application that digitizes front-desk work at a barangay hall. Applicants request educational, medical, and financial assistance online and track their status with a reference number. Authorized staff manage queues, slots, schedules, resident records, official certificates, and the blotter logbook from a role-based, mobile-friendly dashboard.

**[Visit the Public Portal](https://brgy-532-system.vercel.app/)** · [Screenshots](#screenshots) · [Local Setup](#local-installation--setup)

> [!IMPORTANT]
> This repository and its screenshots use fictional sample data only. The live system handles actual barangay operations, so real applicant and resident records belong only in the private backend database. Never commit, publish, or screenshot real records, staff credentials, tokens, or environment values.

## Table of Contents

- [Live System](#live-system)
- [Goals](#goals)
- [How It Works](#how-it-works)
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

Applications are subject to available slots and the schedule set by the Secretary.

The Secretary Panel is restricted to authorized barangay staff. No public demo account is provided, and staff credentials must not be shared or published.

> [!NOTE]
> The first request may take longer while the backend service wakes up.

## Goals

- Replace handwritten logbooks and manual scheduling with searchable digital records.
- Give applicants a clear way to submit assistance requests online.
- Help staff manage slots, schedules, and application queues consistently.
- Produce official documents that print correctly on short and folio paper.
- Separate public access from staff-only records and actions.

## How It Works

```mermaid
flowchart LR
    A[Applicant] --> F[React frontend on Vercel]
    S[Barangay staff] --> F
    F --> B[Express API on Render]
    B --> D[(MongoDB Atlas)]
```

1. An applicant submits an assistance request through the public portal.
2. The backend checks for duplicates and available slots.
3. The applicant uses the reference number to track the status.
4. Staff verify identity and supporting documents in person before approval or release.

## Core Features

### Public assistance queue

- Holiday and closed-date schedule blocking lets the Secretary block specific dates (such as holidays or suspensions),      automatically hiding them on the public form, displaying an upcoming closed-dates notice, and rejecting bypassed submissions on the backend.
- Supports **Educational**, **Medical**, and **Financial** assistance applications, with no account required.
- Validates required fields and Philippine mobile number format, and records applicant consent.
- Checks duplicate submissions and slot availability during submission.
- Treats residency as self-declared online, then verified by staff in person.
- Returns limited status information through reference tracking, not the full application record.
- Lets staff review applications, update status, and archive completed or rejected records.

### Slots and scheduling

- The Secretary sets slot limits and schedule options for each assistance type.
- Holiday and closed-date blocking is applied in the interface and enforced on the server.

### Resident records

- Staff can create, search, and update resident records. Only the Secretary can delete them.

### Official document generation

- Print layouts for certificates and blotter reports hide the interface and set physical margins.
- Supports **Short (8.5" x 11")** and **Folio (8.5" x 13")** paper.

### Barangay blotter logbook

- Tracks incidents as **Recorded**, **Settled**, or **Endorsed to Lupon**.
- Keeps closed records archived separately from the active list.

### Access control and mobile design

- Staff functions require login and role-based authorization.
- Responsive layouts, scrollable tables, and touch-friendly dialogs work on phone and desktop.

## User Roles

| Role | Access |
| --- | --- |
| **Public Applicant** | No account required. Submits assistance applications and tracks limited status information by reference number. |
| **General Staff** | Views the assistance queue and archives; updates application status; archives and unarchives applications; views, creates, and updates resident records; views blotter records and archives. |
| **Secretary** | Manages system data. Has staff processing access; updates slot and schedule settings; lists and creates staff accounts; deletes resident records; creates and updates blotter records. |
| **Captain** | Oversees and approves. Views the assistance queue, archives, resident records, and blotter records; approves or rejects applications; manages holiday and closed-date schedules. Cannot change slot settings, manage staff accounts, edit or delete resident records, archive applications, or manage blotter records. |

Access is enforced by protected backend routes with role checks, not only by hiding interface sections. **Endorsed to Lupon** is a blotter status, not a login role.

## Screenshots

All screenshots use fictional sample data.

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
| Deployment | Vercel (frontend), Render (backend) |

## Project Structure

```text
brgy-532-system/
|-- assets/     # README screenshots using fictional sample data
|-- backend/    # Express API: models, routes, middleware, authentication
|-- frontend/   # React and Vite: public portal and staff panel
`-- README.md
```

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
cp .env.example .env        # Windows PowerShell: Copy-Item .env.example .env
```

Replace every placeholder in `backend/.env` with local development values:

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
| `SEED_ADMIN_PASSWORD` | Password for that account. Use at least 12 characters |

For a fresh local database only, create the first Secretary account:

```bash
node seedAdmin.js
```

> [!WARNING]
> After the seed succeeds, remove `SEED_ADMIN_PASSWORD` from `backend/.env`. Never run the seed against the production database, and never keep seed credentials in production environment variables.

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
cp .env.example .env        # Windows PowerShell: Copy-Item .env.example .env
```

The default local value is:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Open `http://localhost:5173`. The Secretary creates additional staff accounts inside the staff panel.

Never commit real `.env` files. Commit only `.env.example` files with placeholder values.

## Printing Official Documents

1. Open the certificate or blotter report from the staff panel and click **Print**.
2. Choose the matching paper size: **Short (8.5" x 11")** or **Folio (8.5" x 13")**.
3. Set **Margins** to Default and **Scale** to 100%.
4. Turn on **Background graphics** if the document has colored parts.
5. Check names, dates, and reference or case details in the print preview.

Settings differ slightly between browsers and printers, so do a test print first using sample data.

## Deployment

| Part | Host | Setup |
| --- | --- | --- |
| Backend | Render | Root directory `backend`, build command `npm install`, start command `npm start` |
| Frontend | Vercel | Root directory `frontend` |
| Database | MongoDB Atlas | Database user with only the permissions the app needs and a strong unique password |

| Host | Production variables |
| --- | --- |
| Render | `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL` |
| Vercel | `VITE_API_URL` (backend address followed by `/api`) |

Set `CLIENT_URL` to the deployed frontend address. Because `VITE_API_URL` is built into the frontend, redeploy after changing it. The included `vercel.json` rewrites page refreshes to `/index.html` for client-side routing.

## Security & Data Privacy

- Passwords are hashed with bcryptjs and never stored as plain text.
- Login uses signed JWTs, and roles are checked on protected backend routes.
- Public tracking returns limited status information only and excludes archived applications.
- Public slot counts expose numbers only, not applicant records.
- Login, application submission, and tracking are rate limited.
- Helmet and CORS are enabled, with the allowed origin set through `CLIENT_URL`.
- Production secrets stay in hosting environment settings, never in the repository.
- Barangay records, especially blotter entries, involve personal data covered by the Data Privacy Act of 2012 (RA 10173). The barangay should confirm its obligations with the municipal or city office, limit access to those who need it, and keep regular backups.

## Roadmap

- [ ] Stronger slot reservation handling
- [ ] Clearer loading states and shorter backend wake-up delays
- [ ] Expanded staff account management
- [ ] Activity log of who changed what
- [ ] Automatic backups and a restore tool
- [ ] SMS and email queue confirmations
- [ ] QR verification for printed certificates
- [ ] Monthly reports and summaries
- [ ] Automated tests for authorization, slot counting, and tracking privacy

## What This Project Demonstrates

- Server-enforced, role-based access control with JWT authentication
- A privacy-aware public application and tracking flow
- A REST API built with Express, MongoDB Atlas, and Mongoose
- Print-ready official documents using CSS print media queries
- Full-stack deployment with Vercel, Render, and MongoDB Atlas

## Author

**Raymond Cardel Mancera**  
GitHub: [@MonDev883](https://github.com/MonDev883)
