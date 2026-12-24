# TeamFlow – API Documentation

Base URL: `/api`

## Standard Response Format

### Success
```json
{
  "success": true,
  "message": "Descriptive message",
  "data": {}
}
```

### Error
```json
{
  "success": false,
  "message": "Error summary",
  "errors": [
    { "field": "email", "message": "Invalid email address" }
  ]
}
```

### Status Codes
- `200` OK
- `201` Created
- `400` Bad Request / Validation Error / Invalid ObjectId
- `401` Unauthenticated
- `403` Forbidden (Role or Resource Ownership)
- `404` Not Found
- `409` Conflict (Duplicate Email / Already Member)
- `429` Too Many Requests
- `500` Internal Server Error

---

## 1. Health Check
- `GET /api/health` — Public. Returns server status and DB connection state.

## 2. Authentication (`/api/auth`)
- `POST /api/auth/register` — Public. Body: `{ name, email, password }`. Sets HTTP-only JWT cookie. Returns `201`.
- `POST /api/auth/login` — Public. Body: `{ email, password }`. Sets HTTP-only JWT cookie. Returns `200`.
- `POST /api/auth/logout` — Public/Auth. Clears auth cookie. Returns `200`.
- `GET /api/auth/me` — Auth required. Returns current user profile.

## 3. Users (`/api/users`)
- `GET /api/users` — Auth required. Paginated list of users (`search`, `role`, `page`, `limit`).
- `GET /api/users/:id` — Auth required. Returns user summary (or self/admin details).
- `PATCH /api/users/profile` — Auth required. Body: `{ name, avatar }`. Updates own profile (cannot change role).
- `PATCH /api/users/password` — Auth required. Body: `{ currentPassword, newPassword }`. Verifies current password and updates hash.

## 4. Projects (`/api/projects`)
- `POST /api/projects` — `ADMIN`, `MANAGER`. Body: `{ name, description, status?, startDate?, deadline? }`.
- `GET /api/projects` — Auth required. Scoped to user's accessible projects (all for `ADMIN`). Supports `search`, `status`, `page`, `limit`.
- `GET /api/projects/:id` — Auth required (must be member/owner/admin). Returns project details + task progress stats.
- `PATCH /api/projects/:id` — `ADMIN` or project `owner`. Updates project fields.
- `DELETE /api/projects/:id` — `ADMIN` or project `owner`. Deletes project and cascades/cleans up associated tasks, comments, and activities.
- `POST /api/projects/:id/members` — `ADMIN` or project `owner`. Body: `{ userId }`. Adds existing registered user to project.
- `DELETE /api/projects/:id/members/:userId` — `ADMIN` or project `owner`. Removes member (cannot remove owner).

## 5. Tasks (`/api/tasks`)
- `POST /api/tasks` — `ADMIN` or project `owner`/`MANAGER` (must own/manage project). Body: `{ title, description?, project, assignedTo?, status?, priority?, dueDate?, labels? }`. Validates `assignedTo` is in project.
- `GET /api/tasks` — Auth required. Scoped to accessible projects. Filters: `project`, `status`, `priority`, `assignedTo`, `search`, `sortBy`, `sortOrder`, `page`, `limit`.
- `GET /api/tasks/:id` — Auth required (project member/owner/admin). Returns task details.
- `PATCH /api/tasks/:id` — `ADMIN` or project `owner`. Updates task fields; validates `assignedTo` membership.
- `PATCH /api/tasks/:id/status` — Project member/owner/admin (Members can update status of tasks in their projects). Body: `{ status }`. Logs activity.
- `DELETE /api/tasks/:id` — `ADMIN` or project `owner`. Deletes task and its comments.

## 6. Comments (`/api/tasks/:id/comments` & `/api/comments/:id`)
- `POST /api/tasks/:id/comments` — Project member/owner/admin. Body: `{ content }`. Creates comment and logs activity.
- `GET /api/tasks/:id/comments` — Project member/owner/admin. Paginated list of comments for task.
- `DELETE /api/comments/:id` — Comment `author`, project `owner`, or `ADMIN`.

## 7. Dashboard (`/api/dashboard`)
- `GET /api/dashboard/overview` — Auth required. Returns `{ totalProjects, totalTasks, completedTasks, pendingTasks, overdueTasks }`.
- `GET /api/dashboard/task-statistics` — Auth required. Returns status breakdown and priority distribution arrays for Recharts.
- `GET /api/dashboard/recent-activity` — Auth required. Returns latest 10 activities in accessible projects.
- `GET /api/dashboard/upcoming-deadlines` — Auth required. Returns upcoming non-completed tasks sorted by `dueDate`.

## 8. Activity (`/api/activity`)
- `GET /api/activity` — Auth required. Paginated activity feed scoped to user's accessible projects (`project`, `page`, `limit`).
