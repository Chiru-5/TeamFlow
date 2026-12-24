# TeamFlow – Testing Strategy

## 1. Objectives
Verify correctness, security, authorization boundaries, validation, and UI reliability across every feature before merging into `develop`. No feature is marked complete without executed passing tests.

---

## 2. Backend Testing (Jest + Supertest)

### Test Environment
- **Runner**: Jest
- **HTTP Assertions**: Supertest against Express `app` (decoupled from `server.js` listener)
- **Database**: Isolated test database (`mongodb-memory-server` or dedicated local/test MongoDB URI) cleared between test suites.

### Coverage Areas
1. **Authentication**: Register, duplicate email (`409`), invalid email/password (`400`), login success + `Set-Cookie`, wrong password (`401`), `/auth/me` unauthenticated (`401`) vs authenticated (`200`), logout clears cookie.
2. **Projects & Ownership**: Create project (Manager/Admin `201`, Member `403`), list scoped projects, unrelated Manager edit/delete (`403`), add/remove members, invalid ObjectId (`400`), missing project (`404`).
3. **Tasks & Assignment**: Create task, assign to non-member (`400`), Member updates permitted task status (`200`), Member tries to modify task in unrelated project (`403`), search/filter/pagination.
4. **Comments & Activity**: Create comment (`201`), empty comment (`400`), delete comment by non-author (`403`), activity logged on key actions.
5. **Users & Settings**: Profile update cannot escalate `role`, password change verifies `currentPassword`.

---

## 3. Frontend Testing (Vitest + React Testing Library)

### Coverage Areas
1. **Auth Forms**: Login & Register form rendering, client-side validation errors, password visibility toggle, loading state during submission, API error banner.
2. **Protected Routes**: Unauthenticated redirect to `/login`; role-restricted navigation visibility.
3. **Dashboard**: Renders KPI cards and chart containers from mocked API responses; handles loading and error states.
4. **Projects & Tasks**: Project creation modal validation, Task creation/update flow, List/Kanban view rendering, empty state rendering.

---

## 4. Manual & API Verification
- Verify request/response payloads, HTTP status codes, and `httpOnly` cookie behavior via Postman / REST client.
- Verify responsive layouts on desktop, tablet, and mobile viewports.

---

## 5. Reporting Policy
All executed test results, commands, pass/fail counts, bugs found, and fixes will be recorded truthfully in `docs/TESTING_REPORT.md` after running the suites.
