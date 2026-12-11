# Barangay 532 Management System & Public Portal

A full-stack MERN web application that digitizes front-desk work at a barangay hall. Residents can request public assistance online, and staff manage the queue, print official certificates, and keep an incident blotter, all from a secure, mobile-friendly dashboard.

> **Data privacy:** Everything shown in this repository, the live demo, and the screenshots is fictional sample data. No real resident information is stored here.

## Table of Contents

- [Live Demo](#live-demo)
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

## Live Demo

| What | Link |
| --- | --- |
| Public portal & admin panel | https://brgy-532-system.vercel.app |
| Backend API | https://brgy-532-backend.onrender.com |

### Demo Admin Credentials
To test the protected Secretary dashboard, certificate printing, and blotter logbook, log in using the general visitor account:
* **Username:** `demo@brgy532.com`
* **Password:** `Demo123!` *(replace with the exact password you set if different)*
* **Role:** Secretary (Full Admin)

> **Note:** The demo uses fictional data only. Because the backend runs on Render's free tier, the server may take ~30–60 seconds to wake up on the first login attempt.

## Goals

- Replace handwritten logbooks and manual scheduling with searchable digital records.
- Give residents a clear, fair way to book public assistance.
- Produce official documents that print correctly on short and folio paper.
- Give each staff member access only to what their job needs.

## Core Features

### Access control
- **Role-Based Access Control (RBAC):** JWT authentication with separate access levels for the Secretary, Barangay Captain, Treasurer, Lupon, and General Staff.

### Public assistance queue
- Dynamic scheduling for **Educational, Medical, and Financial** assistance.
- Admins configure daily slot limits, time batches, and the documents required for each type.

### Official document generation
- Custom `@media print` layouts that hide the interface and enforce physical paper margins for **Short (8.5" x 11")** and **Folio (8.5" x 13")** paper.
- Used for certificates and blotter reports.

### Barangay blotter logbook
- Incident tracking with status workflows: **Recorded, Settled, Endorsed to Lupon**.
- Secure archiving of closed records.

### Mobile-first design
- Swipeable data tables with horizontal scroll locks, flexible grid layouts, and touch-friendly SweetAlert2 dialogs.

## User Roles

| Role | Typical access (edit to match your system) |
| --- | --- |
| **Secretary** | Manages the assistance queue, prepares and prints certificates, records blotter entries |
| **Barangay Captain** | Reviews and approves documents, views all records |
| **Treasurer** | Views assistance and fee records |
| **Lupon** | Handles blotter cases endorsed to Lupon |
| **General Staff** | Limited access to day-to-day tasks |

Access is enforced on the server, not only by hiding buttons in the interface.

## Screenshots

All images use sample data only.

| Public portal | Assistance queue |
| :---: | :---: |
| ![Public portal home page](./assets/public-portal.png) | ![Assistance queue with slots and batches](./assets/queue.png) |

| Admin dashboard | Certificate print preview |
| :---: | :---: |
| ![Admin dashboard](./assets/admin.png) | ![Certificate print preview on folio paper](./assets/certificate.png) |

| Blotter logbook | On a phone |
| :---: | :---: |
| ![Blotter logbook with status labels](./assets/blotter.png) | ![Mobile dashboard](./assets/mobile.png) |

## Tech Stack

| Layer | Technologies |
| --- | --- |
| Frontend | React (Vite), Tailwind CSS (styling and print media queries), SweetAlert2, Lucide React |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas with Mongoose |
| Security | JSON Web Tokens (JWT), bcryptjs |
| Configuration | CORS, dotenv |

## Project Structure

```
brgy-532-system/
├── backend/    # Express API: models, routes, authentication
└── frontend/   # React (Vite): public portal and admin dashboard
```

## Local Installation & Setup

### Prerequisites

- Node.js (LTS) and npm
- A MongoDB Atlas database (use a separate one for development)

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

Create a `.env` file in the `backend` folder:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=a_long_random_secret
CLIENT_URL=http://localhost:5173
```

| Variable | Description |
| --- | --- |
| `PORT` | Port the API runs on |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret used to sign login tokens. Use a long random value |
| `CLIENT_URL` | Website address allowed to call the API (CORS) |

Start the server:

```bash
npm run dev
```

### 3. Frontend

```bash
cd ../frontend
npm install
```

Create a `.env` file in the `frontend` folder:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the client:

```bash
npm run dev
```

Open http://localhost:5173.

Never commit real `.env` files. Commit `.env.example` files with fake values instead.

## Printing Official Documents

1. Open the certificate or blotter report and click **Print**.
2. Choose the paper size that matches the layout: **Short (8.5" x 11")** or **Folio (8.5" x 13")**.
3. Set **Margins** to Default and **Scale** to 100%.
4. Turn on **Background graphics** if the document has colored parts.
5. Check the print preview before printing on official paper.

Settings can differ slightly between browsers and printers, so do a test print first.

## Deployment

| Part | Host | Setup |
| --- | --- | --- |
| Backend | Render | Root directory `backend`, build command `npm install`, start command `npm start` (or `node server.js`), and the environment variables above |
| Frontend | Vercel | Root directory `frontend`, and `VITE_API_URL` set to the Render address followed by `/api` |
| Database | MongoDB Atlas | Allow the host's network access, and use a user with only the permissions the app needs |

After the first deployment, set `CLIENT_URL` on Render to the Vercel address. Because `VITE_API_URL` is built into the frontend, redeploy the frontend after changing it. If refreshing a page on Vercel shows a 404, add a `vercel.json` that rewrites every path to `/index.html`.

## Security & Data Privacy

- Passwords are hashed with bcryptjs and never stored as plain text.
- Login uses signed JWTs, and each role's access is checked on the server.
- Secrets live in environment variables, never in the code.
- This repository and the demo contain **no real resident data**.
- Barangay records, especially blotter entries, are personal data covered by the Data Privacy Act of 2012 (RA 10173). Before real use, the barangay should confirm its obligations with the municipal or city office, limit access to those who need it, and keep regular backups.

## Roadmap

- Rate limiting on login and public forms
- Activity log of who changed what
- Automatic backups and a restore tool
- SMS and email notifications for queue confirmations
- QR codes to verify printed certificates
- Reports and monthly summaries

## What This Project Demonstrates

- Role-based access control with JWT authentication
- A REST API with MongoDB and Mongoose
- Print-ready layouts with CSS media queries
- Responsive, touch-friendly interfaces
- Deploying a full-stack application (Vercel, Render, and Atlas)

## Author

Raymond Cardel Mancera  
GitHub: [@MonDev883](https://github.com/MonDev883)