# TeamFlow – Database Design

TeamFlow uses **MongoDB** with **Mongoose ODM**. Relationships that require independent lifecycle management and pagination use `ObjectId` references rather than deep embedding.

---

## 1. Entity Relationship Diagram

```mermaid
erDiagram
    USER ||--o{ PROJECT : "owns (owner)"
    USER }o--o{ PROJECT : "joins (members)"
    PROJECT ||--o{ TASK : "contains"
    USER ||--o{ TASK : "assignedTo"
    USER ||--o{ TASK : "createdBy"
    TASK ||--o{ COMMENT : "has"
    USER ||--o{ COMMENT : "authors"
    USER ||--o{ ACTIVITY : "performs (actor)"
    PROJECT ||--o{ ACTIVITY : "scopes"
    TASK ||--o{ ACTIVITY : "references (optional)"
```

---

## 2. Schemas

### 2.1 `User`
| Field | Type | Constraints | Notes |
| :--- | :--- | :--- | :--- |
| `name` | `String` | Required, trim, 2–80 chars | Display name |
| `email` | `String` | Required, unique, lowercase, valid email | Indexed |
| `password` | `String` | Required, min 8 chars, `select: false` | Hashed with `bcrypt` in pre-save hook |
| `avatar` | `String` | Optional, default `""` | Avatar URL or initials fallback |
| `role` | `String` | Enum: `ADMIN`, `MANAGER`, `MEMBER` | Default `MEMBER` |
| `isActive` | `Boolean` | Default `true` | Soft-deactivation support |
| `createdAt` / `updatedAt` | `Date` | Mongoose `timestamps: true` | Auto-managed |

**Indexes**: `{ email: 1 }` (unique), `{ role: 1, isActive: 1 }`.

### 2.2 `Project`
| Field | Type | Constraints | Notes |
| :--- | :--- | :--- | :--- |
| `name` | `String` | Required, trim, 2–120 chars | Project title |
| `description` | `String` | Trim, max 2000 chars | Project summary |
| `owner` | `ObjectId` | Ref `User`, required | Project creator/manager |
| `members` | `[ObjectId]` | Ref `User`, default `[]` | Includes owner or team members |
| `status` | `String` | Enum: `ACTIVE`, `COMPLETED`, `ARCHIVED` | Default `ACTIVE` |
| `startDate` | `Date` | Optional | Project start date |
| `deadline` | `Date` | Optional | Target completion date |
| `createdAt` / `updatedAt` | `Date` | Mongoose `timestamps: true` | Auto-managed |

**Indexes**: `{ owner: 1 }`, `{ members: 1 }`, `{ status: 1, deadline: 1 }`.

### 2.3 `Task`
| Field | Type | Constraints | Notes |
| :--- | :--- | :--- | :--- |
| `title` | `String` | Required, trim, 2–160 chars | Task summary |
| `description` | `String` | Trim, max 4000 chars | Detailed notes |
| `project` | `ObjectId` | Ref `Project`, required | Parent project |
| `assignedTo` | `ObjectId` | Ref `User`, optional (`null`) | Must belong to `project` |
| `createdBy` | `ObjectId` | Ref `User`, required | Task creator |
| `status` | `String` | Enum: `TODO`, `IN_PROGRESS`, `IN_REVIEW`, `COMPLETED` | Default `TODO` |
| `priority` | `String` | Enum: `LOW`, `MEDIUM`, `HIGH`, `URGENT` | Default `MEDIUM` |
| `dueDate` | `Date` | Optional | Deadline |
| `labels` | `[String]` | Trim, max 10 labels | Categorization tags |
| `createdAt` / `updatedAt` | `Date` | Mongoose `timestamps: true` | Auto-managed |

**Indexes**: `{ project: 1, status: 1 }`, `{ assignedTo: 1, status: 1 }`, `{ dueDate: 1 }`, `{ priority: 1 }`.

### 2.4 `Comment`
| Field | Type | Constraints | Notes |
| :--- | :--- | :--- | :--- |
| `task` | `ObjectId` | Ref `Task`, required | Parent task |
| `author` | `ObjectId` | Ref `User`, required | Comment author |
| `content` | `String` | Required, trim, 1–2000 chars | Comment body |
| `createdAt` / `updatedAt` | `Date` | Mongoose `timestamps: true` | Auto-managed |

**Indexes**: `{ task: 1, createdAt: -1 }`.

### 2.5 `Activity`
| Field | Type | Constraints | Notes |
| :--- | :--- | :--- | :--- |
| `actor` | `ObjectId` | Ref `User`, required | User who triggered action |
| `project` | `ObjectId` | Ref `Project`, required | Related project |
| `task` | `ObjectId` | Ref `Task`, optional | Related task if applicable |
| `action` | `String` | Required, enum | e.g., `PROJECT_CREATED`, `MEMBER_ADDED`, `TASK_CREATED`, `TASK_ASSIGNED`, `TASK_STATUS_UPDATED`, `TASK_COMPLETED`, `COMMENT_ADDED` |
| `description` | `String` | Required, max 500 chars | Human-readable summary |
| `createdAt` | `Date` | `timestamps: { createdAt: true, updatedAt: false }` | Immutable log |

**Indexes**: `{ project: 1, createdAt: -1 }`, `{ createdAt: -1 }`.

---

## 3. Pagination & Query Strategy
- Collection endpoints (`GET /api/projects`, `GET /api/tasks`, `GET /api/tasks/:id/comments`, `GET /api/activity`, `GET /api/users`) accept `page` (default `1`) and `limit` (default `10`–`20`, capped at `100`).
- Responses return `{ items, pagination: { page, limit, total, totalPages } }` inside `data`.
