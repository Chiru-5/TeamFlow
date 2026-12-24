# TeamFlow – Team Task & Project Management System

TeamFlow is a full-stack MERN (MongoDB, Express.js, React.js, Node.js) SaaS-style project and task management application built for small development teams. It centralizes project planning, role-based collaboration, task assignment, Kanban workflow tracking, task discussions, and activity auditing.

---

## 1. Problem Statement
Small development teams often struggle to organize projects, assign responsibilities, monitor task progress, track deadlines, and communicate about individual tasks across fragmented tools. TeamFlow solves this by providing a unified workspace with role-based and resource-level authorization.

---

## 2. Features & Functionality
- **Authentication & Security**: Registration, login, logout, HTTP-only JWT cookies, `bcrypt` password hashing, Helmet security headers, CORS allowlist, NoSQL injection sanitization, and auth rate limiting.
- **Role-Based & Resource-Level Authorization**:
  - `ADMIN`: Platform-wide visibility across users, projects, and activities.
  - `MANAGER`: Create/manage owned projects, add/remove existing users, create/assign/manage project tasks.
  - `MEMBER`: View assigned projects and tasks, update task statuses, and participate in task comments.
- **Real-Time Dashboard**: Live KPI cards (total projects, total/completed/pending/overdue tasks), Recharts status & priority charts, recent activity feed, and upcoming deadlines.
- **Project Management**: Create, edit, delete projects, search/filter by status, view task progress bars, and manage project members.
- **Task Management & Kanban Board**: Create, edit, delete, assign, label, search, and filter tasks; switch seamlessly between **Kanban Board** (`To Do`, `In Progress`, `In Review`, `Completed` with drag-and-drop + dropdown fallback) and **List View**; dedicated **My Tasks** page.
- **Comments & Activity Timeline**: Task-level discussion threads and paginated workspace activity audit trail.
- **Team Directory & Settings**: Searchable team directory with role badges and project assignments; profile and password management in Settings.

---

## 3. Tech Stack
- **Frontend**: React 18, Vite, JavaScript, Tailwind CSS, React Router DOM, Axios, React Context API, React Hook Form, Zod, Recharts, Lucide React.
- **Backend**: Node.js, Express.js, MongoDB, Mongoose, JWT (`jsonwebtoken`), `bcryptjs`, Zod, `helmet`, `cors`, `cookie-parser`, `express-rate-limit`, `express-mongo-sanitize`.
- **Testing**: Jest, Supertest, Vitest, React Testing Library.

---

## 4. Architecture & Folder Structure
```text
TeamFlow/
├── client/                 # React + Vite + Tailwind frontend
│   ├── src/
│   │   ├── components/     # common/, dashboard/, projects/, tasks/
│   │   ├── context/        # AuthContext
│   │   ├── layouts/        # AppLayout, AuthLayout
│   │   ├── pages/          # Login, Register, Dashboard, Projects, MyTasks, Team, Activity, Settings
│   │   ├── routes/         # ProtectedRoute, PublicOnlyRoute
│   │   └── services/       # Axios client + domain API modules
├── server/                 # Express + Mongoose backend
│   ├── src/
│   │   ├── config/         # env validation, MongoDB connection
│   │   ├── controllers/    # HTTP request/response handlers
│   │   ├── middleware/     # auth, authorize, validate, errorHandler
│   │   ├── models/         # User, Project, Task, Comment, Activity
│   │   ├── routes/         # Express API routers
│   │   ├── services/       # Business logic & resource-level authZ
│   │   ├── utils/          # AppError, asyncHandler, jwt, pagination, seed
│   │   └── validators/     # Zod schemas
│   └── tests/              # Jest + Supertest integration tests
└── docs/                   # Requirements, Architecture, DB, API, Testing & Code0 reports
```

---

## 5. Documentation
- [Project Requirements](docs/PROJECT_REQUIREMENTS.md)
- [System Architecture](docs/ARCHITECTURE.md)
- [Database Design](docs/DATABASE_DESIGN.md)
- [API Documentation](docs/API_DOCUMENTATION.md)
- [Implementation Plan](docs/IMPLEMENTATION_PLAN.md)
- [Testing Strategy](docs/TESTING_STRATEGY.md)
- [Testing Report](docs/TESTING_REPORT.md)
- [Code0 Usage Report](docs/CODE0_USAGE_REPORT.md)

---

## 6. Setup & Installation

### Prerequisites
- Node.js >= 20
- MongoDB (local instance or MongoDB Atlas)

### 1. Clone & Configure Environment Variables
```bash
git clone https://github.com/Chiru-5/TeamFlow.git
cd TeamFlow
```

Create `server/.env` from `server/.env.example`:
```env
MONGODB_URI=mongodb://127.0.0.1:27017/teamflow
JWT_SECRET=your_strong_secret_key
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
NODE_ENV=development
PORT=5000
```

Create `client/.env` from `client/.env.example`:
```env
VITE_API_BASE_URL=http://localhost:5000/api
```

### 2. Install Dependencies & Seed Development Data
```bash
cd server && npm install
npm run seed   # Optional: populates demo Admin, Manager, and Member accounts
cd ../client && npm install
```

Demo accounts created by `npm run seed` (password: `Password123`):
- **Admin**: `admin@teamflow.dev`
- **Manager**: `manager@teamflow.dev`
- **Member**: `marcus@teamflow.dev`

### 3. Run Locally
```bash
# Terminal 1 – Backend
cd server && npm run dev

# Terminal 2 – Frontend
cd client && npm run dev
```

---

## 7. Running Tests
```bash
# Backend Jest + Supertest (requires local MongoDB)
cd server && npm test

# Frontend Vitest + React Testing Library
cd client && npm test
```

Latest verified test results:
- **Backend**: 7/7 suites passed, 23/23 tests passed (85.21% statement coverage).
- **Frontend**: 5/5 test files passed, 9/9 tests passed.

---

## 8. Role of AI & Code0 Extension
Code0 (`frigga.code0`) was installed in VS Code (`code --install-extension frigga.code0`) as part of the Frigga Cloud assessment workflow. All architecture decisions, security controls, and test executions were independently reviewed and verified. See [CODE0_USAGE_REPORT.md](docs/CODE0_USAGE_REPORT.md) for the structured activity log.

---

## 9. Known Limitations
- Password reset email delivery is not implemented (no SMTP provider configured); the Forgot Password page communicates this transparently.
- Production deployment URLs are pending external hosting setup (Vercel for `client/`, Render/Node host for `server/`, MongoDB Atlas for database).
