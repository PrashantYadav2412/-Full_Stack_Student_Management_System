# EduPulse — Full Stack Student Management System

A full-stack Student Management System built with **React.js (Vite)**, **Node.js**, **Express.js**, and **MySQL**, featuring full CRUD operations, multi-field search, department & status filtering, sortable columns, pagination, academic KPI analytics, CSV export, and accessible light/dark mode support.

## Features

- **Full CRUD Management**: Create, view, edit, and delete student records with client-side and server-side validation (`400` field errors, `409` duplicate email/Student ID detection).
- **Real-Time Search & Filtering**: Search across student name, Student ID, email, and department; filter by department and academic status (`Active`, `On Leave`, `Probation`, `Graduated`); sort across columns; paginate results.
- **Academic Overview Dashboard**: Live KPI cards for Total Students, Active Enrolled, Average GPA, and Average Attendance calculated from MySQL.
- **CSV Export**: Download the currently filtered student directory as a spreadsheet-safe CSV file.
- **Modern Accessible UI**: Native `<dialog>` modals with unsaved-changes confirmation, `@container`-responsive table that adapts into stacked cards on small screens, blur-then-input validation, and system-aware light/dark theme toggle.
- **Production & Docker Ready**: Express can serve the compiled React bundle (`SERVE_CLIENT=true`), with `Dockerfile` and `docker-compose.yml` included for one-command containerized deployment.

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| Frontend | React 19, Vite 6, Lucide Icons, Modern CSS (`light-dark()`, `@container`, `<dialog>`) |
| Backend | Node.js, Express.js 4, Helmet, CORS, Morgan |
| Database | MySQL 8 (`mysql2/promise` connection pool, parameterized SQL queries) |
| Testing | Node.js built-in test runner (`node:test`, `node:assert`) |

## Project Structure

```text
-Full_Stack_Student_Management_System/
├── client/                 # React + Vite frontend
│   ├── src/
│   │   ├── api/            # REST API client
│   │   ├── components/     # Header, StatsGrid, SearchFilterBar, StudentTable, Dialogs, Toasts
│   │   ├── hooks/          # Theme hook (<meta name="color-scheme">)
│   │   └── styles/         # Design tokens & global responsive CSS
│   └── vite.config.js      # Vite dev proxy -> http://localhost:5000
├── database/
│   ├── schema.sql          # MySQL database & students table DDL
│   └── seed.sql            # 12 sample student records
├── server/
│   ├── scripts/initDb.js   # Database & seed initializer
│   ├── src/
│   │   ├── config/         # Environment & MySQL pool configuration
│   │   ├── controllers/    # Express route handlers & CSV export
│   │   ├── middleware/     # Error & MySQL status handlers
│   │   ├── repositories/   # Parameterized MySQL queries
│   │   ├── routes/         # /api/students endpoints
│   │   ├── validators/     # Input & query validation
│   │   ├── app.js          # Express app factory
│   │   └── server.js       # HTTP server entrypoint
│   └── tests/              # Validator & REST API integration tests
├── Dockerfile
├── docker-compose.yml
└── package.json
```

## Local Setup

### 1. Prerequisites

- **Node.js** 20+ (`node -v`)
- **MySQL** 8.0+ running locally (or a hosted MySQL database such as Railway, Aiven, or TiDB Cloud)

### 2. Install Dependencies

From the repository root (`-Full_Stack_Student_Management_System`):

```bash
npm run install:all
npm install
```

### 3. Configure MySQL Environment

Copy `server/.env.example` to `server/.env` (already created for local defaults) and update your MySQL credentials:

```env
PORT=5000
NODE_ENV=development
CLIENT_ORIGIN=http://localhost:5173
SERVE_CLIENT=false

DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=student_management
```

### 4. Initialize & Seed the Database

```bash
npm run db:seed
```

This executes `database/schema.sql` and seeds 12 sample records from `database/seed.sql` if the table is empty. (Use `node server/scripts/initDb.js --force` to reset and re-seed.)

### 5. Run in Development

Start both the Express API (`http://localhost:5000`) and React Vite dev server (`http://localhost:5173`):

```bash
npm run dev
```

Or run them separately:

```bash
npm run dev:server
npm run dev:client
```

## Running with Docker Compose

If you have Docker installed, you can launch MySQL 8.4 + the full-stack Node/React server in one command:

```bash
docker compose up --build
```

Then open `http://localhost:5000`.

## API Reference

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Checks API & MySQL connectivity |
| `GET` | `/api/students` | List students with `search`, `department`, `status`, `sortBy`, `sortOrder`, `page`, `limit` |
| `GET` | `/api/students/export` | Export matching students as `students-export.csv` |
| `GET` | `/api/students/:id` | Get a single student record |
| `POST` | `/api/students` | Create a new student record |
| `PUT` | `/api/students/:id` | Update an existing student record |
| `DELETE` | `/api/students/:id` | Delete a student record |

## Testing & Production Build

Run backend unit & API integration tests:

```bash
npm test
```

Build the React frontend for production (`client/dist`):

```bash
npm run build
```

Serve the production build directly from Express:

```bash
SERVE_CLIENT=true NODE_ENV=production npm start
```

## Deployment Guide

- **Single-Service Hosting (Render / Railway / Fly.io)**:
  1. Provision a MySQL database and run `database/schema.sql` (+ `database/seed.sql`).
  2. Set `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `SERVE_CLIENT=true`, and `CLIENT_ORIGIN=*`.
  3. Build command: `npm run install:all && npm run build`
  4. Start command: `npm start`
- **Split Hosting (Vercel for `client/` + Render/Railway for `server/`)**:
  - Set `VITE_API_BASE_URL` in Vercel to your Express API URL and set `CLIENT_ORIGIN` on the backend to your Vercel URL.
