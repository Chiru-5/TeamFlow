# TeamFlow – System Architecture

## 1. High-Level Architecture

TeamFlow follows a decoupled client-server MERN architecture:

```mermaid
flowchart LR
    Browser["React + Vite Client (Tailwind CSS, Context API, Axios)"] -->|HTTPS / JSON + HTTP-Only Cookies| API["Express.js REST API"]
    API --> MW["Middleware (Helmet, CORS, Rate Limit, Auth, Validate, Error)"]
    MW --> Routes["Routes"]
    Routes --> Controllers["Controllers (HTTP I/O)"]
    Controllers --> Services["Services (Business Logic & AuthZ)"]
    Services --> Models["Mongoose Models"]
    Models --> DB[("MongoDB")]
```

---

## 2. Backend Layered Architecture (`server/src/`)

| Layer | Directory | Responsibility |
| :--- | :--- | :--- |
| **Config** | `config/` | Environment variable validation (`env.js`) and MongoDB connection (`db.js`). |
| **Models** | `models/` | Mongoose schemas, hooks (password hashing), virtuals, and indexes. |
| **Validators** | `validators/` | Zod schemas for request body, query, and params validation. |
| **Middleware** | `middleware/` | `auth.js` (JWT cookie verification), `authorize.js` (role checks), `validate.js` (Zod runner + ObjectId checks), `errorHandler.js` (centralized error formatting). |
| **Routes** | `routes/` | Express routers mapping endpoints to middleware and controllers. |
| **Controllers** | `controllers/` | Parse validated HTTP requests, invoke services, set cookies, and return standardized JSON responses. |
| **Services** | `services/` | Core business logic, resource-level authorization checks, MongoDB queries/aggregations, and activity logging. |
| **Utils** | `utils/` | `AppError` class, `asyncHandler` wrapper, pagination helper, cookie/JWT helpers. |

### Key Architectural Decisions
1. **Service Layer Separation**: Business logic and resource-level authorization live in `services/` rather than `controllers/`. This keeps HTTP handling thin and makes business rules testable.
2. **HTTP-Only Cookie JWT**: Tokens are issued in `httpOnly` cookies rather than `localStorage` to mitigate XSS token theft. Axios is configured with `withCredentials: true`.
3. **Centralized Error Handling**: All operational errors use `AppError(message, statusCode, errors)` and flow through `errorHandler.js`, which maps Mongoose `CastError`, duplicate key (`11000`), and Zod validation errors to consistent JSON responses without leaking stack traces in production.

---

## 3. Frontend Architecture (`client/src/`)

| Directory | Responsibility |
| :--- | :--- |
| `services/` | Configured Axios instance (`api.js` with `VITE_API_BASE_URL` and `withCredentials: true`) and domain API modules (`authService.js`, `projectService.js`, `taskService.js`, etc.). |
| `context/` | `AuthContext.jsx` managing authenticated user state, login, register, logout, and session hydration via `/api/auth/me`. |
| `routes/` | `ProtectedRoute.jsx` and `RoleRoute.jsx` guarding private and role-restricted pages. |
| `layouts/` | `AppLayout.jsx` (responsive sidebar, top navbar, user menu, mobile drawer) and `AuthLayout.jsx`. |
| `components/` | Reusable UI primitives (`common/`), `dashboard/`, `projects/`, `tasks/` (List + Kanban + TaskModal), and `team/`. |
| `pages/` | Route-level views (`LoginPage`, `RegisterPage`, `ForgotPasswordPage`, `DashboardPage`, `ProjectsPage`, `ProjectDetailPage`, `TasksPage`, `MyTasksPage`, `TeamPage`, `ActivityPage`, `SettingsPage`). |
| `utils/` | Date formatting, status/priority badge styles, and error message extraction. |

---

## 4. Security & Reliability Controls

- **Helmet**: Sets secure HTTP headers.
- **CORS**: Restricted to `CLIENT_URL` with `credentials: true`.
- **Rate Limiting**: Stricter limiter on `/api/auth/login` and `/api/auth/register` to prevent brute-force attacks.
- **NoSQL Injection Prevention**: Strict Zod input validation (stripping unknown keys) + `express-mongo-sanitize` / explicit query construction.
- **Mass Assignment Prevention**: Controllers/validators whitelist allowed fields before passing to services/models.
