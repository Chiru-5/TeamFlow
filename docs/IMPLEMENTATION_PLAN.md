# TeamFlow – Implementation Plan

## 1. Git & Branching Workflow
- **Branches**:
  - `main`: Production-ready releases.
  - `develop`: Integration branch for verified features.
  - `feature/<name>`: Individual feature branches merged into `develop` after testing.
- **Feature Lifecycle**:
  1. Create/switch to `feature/<name>`.
  2. Implement backend + frontend + tests.
  3. Run tests and verify functionality.
  4. Update documentation.
  5. Commit with conventional commit message (`feat:`, `test:`, `fix:`, `docs:`, `refactor:`).
  6. Push feature branch to GitHub, merge into `develop`, and push `develop`.

---

## 2. Implementation Sequence

| Phase | Branch | Scope |
| :--- | :--- | :--- |
| **Phase 1** | `feature/project-setup` | Initialize `server/` (Express, Mongoose, Helmet, CORS, env validation, `/api/health`) and `client/` (Vite, React, Tailwind CSS, Router, Axios client, base shell). |
| **Phase 2** | `feature/authentication` | User model, bcrypt, JWT HTTP-only cookies, auth/role middleware, Login/Register/Forgot-Password UI, `AuthContext`, `ProtectedRoute`. |
| **Phase 3** | `feature/dashboard` | Dashboard aggregation APIs (`overview`, `task-statistics`, `recent-activity`, `upcoming-deadlines`), KPI cards, Recharts visualizations. |
| **Phase 4** | `feature/project-management` | Project model, CRUD + member management APIs, ownership checks, Projects list, Project detail, create/edit/delete modals. |
| **Phase 5** | `feature/task-management` | Task model, CRUD + search/filter/sort + assignment validation, List view, Task modal, Task details, My Tasks page. |
| **Phase 6** | `feature/kanban-board` | 4-column Kanban board (`TODO`, `IN_PROGRESS`, `IN_REVIEW`, `COMPLETED`), reliable status transitions, backend sync, List/Board toggle. |
| **Phase 7** | `feature/comments` & `feature/activity-tracking` | Comment model & APIs, Activity model & automatic logging, Task discussion UI, Activity timeline page. |
| **Phase 8** | `feature/team-management` | Team member directory, role badges, user search, project member assignment UI. |
| **Phase 9** | `feature/documentation` / polish | Settings page (profile & password change), responsive polish, loading/empty/error states, confirmation dialogs. |
| **Phase 10** | `feature/testing` | Full Jest + Supertest backend suite, Vitest + RTL frontend suite, manual API verification, `docs/TESTING_REPORT.md`. |
| **Phase 11** | `feature/documentation` | Complete `README.md`, `docs/CODE0_USAGE_REPORT.md`, and screenshots. |
| **Phase 12** | `feature/deployment` | Production CORS/cookie/env config, deployment verification. |

---

## 3. Code0 VS Code Extension Plan
Code0 (`frigga.code0`) will be used genuinely across at least 5 documented activities:
1. **Architecture Understanding** (backend structure & controller-service-model separation).
2. **React Component Development** (reusable task cards & dashboard widgets).
3. **Backend API Development** (task APIs & validation).
4. **Debugging** (investigating and resolving a real bug).
5. **Testing & Refactoring** (identifying missing tests & reducing duplication).

Each interaction will be recorded in `docs/CODE0_USAGE_REPORT.md` with actual prompts, responses, and independent verification.
