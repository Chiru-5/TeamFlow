# TeamFlow – Testing Report

## 1. Test Environment
- **OS**: Windows
- **Node.js**: `v22.16.0`
- **Database**: MongoDB (`mongodb://127.0.0.1:27017/teamflow_test`)
- **Backend Test Stack**: Jest `29.7.0`, Supertest `7.0.0`
- **Frontend Test Stack**: Vitest `2.1.9`, React Testing Library `16.1.0`, jsdom `25.0.1`

---

## 2. Backend Integration & Authorization Test Results

Command executed:
```powershell
npx jest --runInBand --forceExit --coverage
```

### Summary
- **Test Suites**: 7 passed, 7 total
- **Tests**: 23 passed, 23 total
- **Coverage**:
  - Statements: **85.21%**
  - Branches: **53.22%**
  - Functions: **86.44%**
  - Lines: **86.03%**

### Test Suites Executed
| Suite | Tests | Scope Verified | Result |
| :--- | :---: | :--- | :--- |
| `tests/health.test.js` | 2 | `/api/health` 200 OK, unknown route 404 | Passed |
| `tests/auth.test.js` | 7 | Registration, role escalation prevention (`MEMBER`), `httpOnly` cookie, duplicate email `409`, validation `400`, login, `/auth/me`, wrong password `401`, logout | Passed |
| `tests/dashboard.test.js` | 4 | Scoped KPI overview, outsider zero-count scoping, status & priority aggregations, recent activity & upcoming deadlines | Passed |
| `tests/project.test.js` | 4 | Manager project creation `201`, Member block `403`, unrelated Manager edit/delete block `403`, member add/remove, duplicate member `409`, invalid ObjectId `400`, missing `404` | Passed |
| `tests/task.test.js` | 3 | Task creation, rejecting assignment to non-member `400`, member status update `200`, outsider block `403`, search & `assignedTo=me` filtering, deletion | Passed |
| `tests/commentActivity.test.js` | 1 | Comment creation `201`, empty comment `400`, outsider `403`, activity feed retrieval `200`, author vs outsider comment deletion | Passed |
| `tests/user.test.js` | 2 | User directory search, profile update without role escalation, current password verification on password change | Passed |

---

## 3. Frontend Component & UI Test Results

Command executed:
```powershell
npm test
```

### Summary
- **Test Files**: 5 passed, 5 total
- **Tests**: 9 passed, 9 total

### Test Files Executed
| File | Tests | Scope Verified | Result |
| :--- | :---: | :--- | :--- |
| `src/App.test.jsx` | 1 | Unauthenticated user renders Login page | Passed |
| `src/pages/AuthPages.test.jsx` | 4 | Login form validation, password visibility toggle, API error alert, Register password validation, `ProtectedRoute` redirect | Passed |
| `src/pages/DashboardPage.test.jsx` | 2 | KPI cards, activity & deadline rendering from API, error state alert | Passed |
| `src/pages/ProjectsPage.test.jsx` | 1 | Project cards rendering, progress bar, Create Project modal submission | Passed |
| `src/pages/Tasks.test.jsx` | 1 | Kanban board column headings, status update callback, List view toggle | Passed |

---

## 4. Bugs Identified & Fixes Applied During Testing
1. **Frontend test dependency (`@testing-library/user-event`)**: Initial `AuthPages.test.jsx` imported `@testing-library/user-event` which was not installed in `package.json`. Switched to `fireEvent` from `@testing-library/react` to avoid unnecessary dependencies; all 4 auth UI tests passed.
2. **Ambiguous text query in `Tasks.test.jsx`**: `screen.getByText('To Do')` matched both `<option>To Do</option>` and Kanban column `<h3>To Do</h3>`. Updated assertion to `screen.getByRole('heading', { name: 'To Do' })`.

---

## 5. Known Limitations
- Frontend tests mock service modules (`authService`, `dashboardService`, `projectService`, `taskService`); end-to-end browser Playwright/Cypress tests were not added.
- Drag-and-drop on the Kanban board uses native HTML5 drag events alongside a `<select>` status dropdown fallback for keyboard/touch accessibility.
- Production deployment to Vercel/Render requires configuring external hosting credentials and MongoDB Atlas URI.
