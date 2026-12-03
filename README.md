# Barangay 532 Management System & Public Portal

A full-stack MERN web application designed to digitize local government front-desk operations. This system streamlines public assistance requests, automated certificate generation, and incident blotter management through a secure, mobile-responsive dashboard.

## 🚀 Live Demo
* **Public Portal & Admin Panel:** [Link to Vercel will go here]
* **Backend API:** [Link to Render will go here]

## ✨ Core Features

* **Role-Based Access Control (RBAC):** Secure JWT authentication with distinct access levels for the Secretary, Barangay Captain, Treasurer, Lupon, and General Staff.
* **Public Assistance Queue:** Dynamic scheduling system for Educational, Medical, and Financial assistance. Admins can configure daily slot limits, time batches, and specific document requirements.
* **Official Document Generation:** Custom-built `@media print` CSS layouts that strip UI elements and enforce strict physical paper margins (Short 8.5"x11" and Folio 8.5"x13") for printing official Certificates and Blotter Reports.
* **Barangay Blotter Logbook:** Comprehensive incident tracking with status workflows (Recorded, Settled, Endorsed to Lupon) and a secure data archiving system.
* **Mobile-First Responsive Design:** Swipeable data tables with horizontal scroll locks, flexible grid layouts, and touch-friendly SweetAlert2 modal interactions.

## 💻 Tech Stack

**Frontend:**
* React.js (Vite)
* Tailwind CSS (Styling & Print Media Queries)
* SweetAlert2 (Interactive Modals & Alerts)
* Lucide React (UI Iconography)

**Backend:**
* Node.js & Express.js
* MongoDB Atlas & Mongoose (Database & ODM)
* JSON Web Tokens (JWT) & bcryptjs (Security)
* CORS & dotenv (Environment Management)

## 🛠️ Local Installation & Setup

1. **Clone the repository:**
   \`\`\`bash
   git clone https://github.com/MonDev883/brgy-532-system.git
   cd brgy-532-system
   \`\`\`

2. **Setup the Backend:**
   \`\`\`bash
   cd backend
   npm install
   \`\`\`
   * Create a `.env` file in the `backend` folder and add:
     \`\`\`env
     PORT=5000
     MONGO_URI=your_mongodb_connection_string
     JWT_SECRET=your_jwt_secret_key
     \`\`\`
   * Start the server: `npm run dev`

3. **Setup the Frontend:**
   \`\`\`bash
   cd ../frontend
   npm install
   \`\`\`
   * Create a `.env` file in the `frontend` folder and add:
     \`\`\`env
     VITE_API_URL=http://localhost:5000/api
     \`\`\`
   * Start the client: `npm run dev`

## 📸 System Previews
*(Add screenshots of your mobile dashboard, the print preview layout, and the Assistance Queue here)*