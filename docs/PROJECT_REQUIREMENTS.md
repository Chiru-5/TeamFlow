# TeamFlow – Project Requirements

## 1. Overview

**TeamFlow** is a full-stack MERN (MongoDB, Express.js, React.js, Node.js) team task and project management application designed for small development teams. It centralizes project organization, task assignment, progress tracking, deadline monitoring, and task-level collaboration.

---

## 2. Target Users & Roles

| Role | Description | Key Capabilities |
| :--- | :--- | :--- |
| **ADMIN** | Platform administrator | Manage platform users (view all users, activate/deactivate, manage roles), access administrative views, and oversee all projects/activities. |
| **MANAGER** | Project lead | Create and manage owned projects, add/remove existing registered users to owned projects, create/assign/edit/delete tasks within owned projects, view project activity. |
| **MEMBER** | Team contributor | View projects they belong to, view tasks in those projects (and filter to "My Tasks"), update permitted task statuses on accessible tasks, add comments to accessible tasks. |

### Resource-Level Authorization Rules
Role checks alone are insufficient; every endpoint enforces resource ownership and membership:
1. A **Manager** cannot edit, delete, or add members to a project owned by another Manager (unless ADMIN).
2. A **Member** cannot view or modify tasks belonging to a project they are not a member of.
3. Tasks can only be assigned to users who are members (or owner) of that task's project.
4. A user can only edit/delete their own comments (or an ADMIN/project owner where permitted) and can only update their own profile/password.
5. Users cannot escalate their own `role` via profile update or registration.

---

## 3. Functional Requirements

### 3.1 Authentication & Account Management
- **FR-AUTH-01**: Users can register with name, email, and password (default role `MEMBER`, or selectable only if explicitly allowed; self-registration defaults to `MEMBER` to prevent privilege escalation).
- **FR-AUTH-02**: Users can log in with email and password; credentials are verified against bcrypt hashes.
- **FR-AUTH-03**: Authentication uses JWT stored in an `httpOnly` cookie (`SameSite=Lax` in dev, `SameSite=None; Secure` in production cross-origin).
- **FR-AUTH-04**: Users can log out, clearing the auth cookie.
- **FR-AUTH-05**: Authenticated users can fetch their current profile (`GET /api/auth/me`), update their profile name/avatar (`PATCH /api/users/profile`), and change their password (`PATCH /api/users/password`).
- **FR-AUTH-06**: Forgot-password UI is provided with clear notice if email delivery is not configured (no fake "email sent" claims).

### 3.2 Dashboard & Analytics
- **FR-DASH-01**: Display welcome message and real-time KPI cards: Total Projects, Total Tasks, Completed Tasks, Pending Tasks, Overdue Tasks.
- **FR-DASH-02**: Task completion & status distribution chart (Recharts).
- **FR-DASH-03**: Task priority distribution chart (Recharts).
- **FR-DASH-04**: Recent activity feed scoped to the user's accessible projects.
- **FR-DASH-05**: Upcoming deadlines list sorted by nearest due date.

### 3.3 Project Management
- **FR-PROJ-01**: List projects visible to the authenticated user (all for ADMIN, owned/member for MANAGER/MEMBER) with pagination, search, and status filtering.
- **FR-PROJ-02**: Managers and Admins can create projects (name, description, startDate, deadline, status).
- **FR-PROJ-03**: Project details page showing metadata, progress percentage (computed from completed vs total tasks), owner, members, and project tasks.
- **FR-PROJ-04**: Project owner (or Admin) can edit project details, delete the project (with confirmation modal), and add/remove existing registered users as members.

### 3.4 Task Management & Kanban Board
- **FR-TASK-01**: Create, edit, and delete tasks within accessible projects (title, description, project, assignedTo, priority, status, dueDate, labels).
- **FR-TASK-02**: Support two views: **List View** and **Kanban Board View** (`To Do`, `In Progress`, `In Review`, `Completed`).
- **FR-TASK-03**: Task cards display title, priority badge, assigned member, due date, labels, and comment count.
- **FR-TASK-04**: Status updates (via dropdown or drag-and-drop) persist immediately to the backend and record an activity entry.
- **FR-TASK-05**: Search by keyword, filter by status/priority/project/assignee, and sort by due date/priority/createdAt.
- **FR-TASK-06**: Dedicated **My Tasks** view showing tasks assigned to the logged-in user.

### 3.5 Comments & Activity Tracking
- **FR-COMM-01**: Users with access to a task can view comments and add new comments.
- **FR-COMM-02**: Authors (or Admins) can delete comments.
- **FR-ACT-01**: Automatically log activities for project creation, member additions, task creation, task assignment, task status changes, task completion, and comment creation.
- **FR-ACT-02**: Provide a paginated Activity feed page.

### 3.6 Team Management
- **FR-TEAM-01**: View registered team members, their roles, active status, and project assignments.
- **FR-TEAM-02**: Search/filter team members and assign existing users to projects (Manager/Admin).

---

## 4. Non-Functional Requirements

- **NFR-SEC-01**: Passwords hashed with `bcrypt` (salt rounds >= 10); password hashes never returned in API responses.
- **NFR-SEC-02**: Input validation on both client (Zod + React Hook Form) and server (Zod), NoSQL injection prevention (sanitized queries + strict schemas), Helmet headers, CORS allowlist, and rate limiting on auth routes.
- **NFR-PERF-01**: MongoDB indexes on frequently queried fields (`email`, `project`, `assignedTo`, `status`, `createdAt`).
- **NFR-PERF-02**: Pagination on list endpoints (`projects`, `tasks`, `comments`, `activity`, `users`).
- **NFR-UX-01**: Responsive SaaS UI across desktop, laptop, tablet, and mobile with loading, empty, error, and confirmation states.
- **NFR-MAINT-01**: Modular layered backend (`routes -> controllers -> services -> models`) and modular React frontend.
