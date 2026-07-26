# Auction11 — Full MERN Stack (Player Live Auction System)

This is the complete MERN stack project: **MongoDB + Express.js + React.js + Node.js**, split into two
folders that run as separate processes and talk to each other over REST + Socket.IO.

```
Auction11-MERN-Stack/
├── backend/     ← Node.js + Express + MongoDB API (port 5000)
└── frontend/    ← React (Vite) + Tailwind CSS app (port 5173)
```

## Quick Start

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env
# edit .env: set MONGO_URI, JWT_SECRET, JWT_REFRESH_SECRET, ADMIN_EMAIL/ADMIN_PASSWORD, SMTP_* (optional)
npm run seed     # creates the first Administrator account
npm run dev      # starts the API on http://localhost:5000
```

### 2. Frontend

```bash
cd frontend
npm install
cp .env.example .env
# defaults already point at http://localhost:5000 — only edit if your backend runs elsewhere
npm run dev       # starts the app on http://localhost:5173
```

### 3. Log in

Open `http://localhost:5173`, log in with the Administrator credentials from `backend/.env`
(`ADMIN_EMAIL` / `ADMIN_PASSWORD`), then create Auction Manager accounts from the Admin dashboard.
Players can self-register from the landing page.

## Where to find things

- **Backend architecture, all API routes, bid-validation logic:** `backend/README.md`
- **Frontend architecture, folder structure, API integration map, design system:** `frontend/README.md`
- **Full source code as one browsable PDF:** see `Auction11-FullStack-SourceCode.pdf` (provided separately)

## Tech Stack Summary

| Layer | Technology |
|---|---|
| Database | MongoDB (Mongoose ODM) |
| Backend | Node.js, Express.js, JWT auth, Socket.IO, Multer |
| Frontend | React.js (Vite), Tailwind CSS, React Router, Axios, Socket.IO client, Recharts |
| Real-time | Socket.IO — live bid broadcasting between manager and all connected viewers |

Both halves were built together against the same data contracts, so the frontend's `services/*.js`
files call the backend's actual route shapes exactly — no adapter layer needed.
