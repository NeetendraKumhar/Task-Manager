# Architecture

## Overview

```
Browser                                   Server                                  Database
┌──────────────────────────┐   HTTP/JSON  ┌──────────────────────────┐            ┌─────────┐
│ React pages              │              │ Express routes           │            │ MongoDB │
│  └ hooks / context       │  Bearer JWT  │  └ auth middleware       │  Mongoose  │  users  │
│     └ services (Axios) ──┼─────────────▶│     └ validators         ├───────────▶│  tasks  │
│ React Router             │◀─────────────┼        └ controllers     │            └─────────┘
└──────────────────────────┘              │           └ models       │
                                          │ central error handler    │
                                          └──────────────────────────┘
```

## Request flow (example: edit a task)

1. `TaskFormModal` calls `taskService.updateTask`.
2. The Axios interceptor adds `Authorization: Bearer <token>`.
3. `protect` verifies the token and loads the user into `req.user`.
4. express-validator rules check the id and body.
5. The controller searches for `{ _id: id, user: req.user._id }`. No match gives 404.
6. Only allowed fields are copied, Mongoose validates and saves.
7. The frontend shows a notification and pages refetch their data.

## Database design

### users

| Field       | Type   | Rules                                |
| ----------- | ------ | ------------------------------------ |
| `name`      | String | required, 2 to 50 characters         |
| `email`     | String | required, unique, stored lowercase   |
| `password`  | String | bcrypt hash, hidden from queries     |
| `createdAt` | Date   | automatic                            |

### tasks

| Field         | Type     | Rules                                     |
| ------------- | -------- | ----------------------------------------- |
| `title`       | String   | required, up to 120 characters            |
| `description` | String   | up to 2000 characters                     |
| `deadline`    | Date     | optional                                  |
| `status`      | String   | `Pending` (default) or `Completed`        |
| `priority`    | String   | `Low`, `Medium` (default) or `High`       |
| `user`        | ObjectId | required reference to `User`, immutable   |
| `createdAt`   | Date     | automatic                                 |
| `updatedAt`   | Date     | automatic                                 |

Relationship: one user has many tasks. Indexes: `{user, createdAt}` and `{user, status, deadline}`.

## Overdue rule

A task is overdue when `status` is `Pending`, it has a deadline, and the deadline has passed. It is calculated on request and never stored. Overdue tasks are therefore also counted as pending: **Total = Pending + Completed**.

The website saves a chosen date as 11:59 pm of that day in the user's time zone, so a task becomes overdue only after its deadline day ends.

## REST API

Base URL: `/api`. Protected routes need `Authorization: Bearer <token>`.

| Method | Route               | Auth | Body                                                        |
| ------ | ------------------- | ---- | ----------------------------------------------------------- |
| POST   | `/auth/register`    | No   | `name`, `email`, `password`                                 |
| POST   | `/auth/login`       | No   | `email`, `password`                                         |
| GET    | `/auth/me`          | Yes  |                                                             |
| POST   | `/tasks`            | Yes  | `title`, optional `description` `deadline` `priority` `status` |
| GET    | `/tasks`            | Yes  |                                                             |
| GET    | `/tasks/stats`      | Yes  | (dashboard data)                                            |
| GET    | `/tasks/:id`        | Yes  |                                                             |
| PUT    | `/tasks/:id`        | Yes  | any task fields; omitted fields stay unchanged              |
| PATCH  | `/tasks/:id/status` | Yes  | `status`                                                    |
| DELETE | `/tasks/:id`        | Yes  |                                                             |
| GET    | `/health`           | No   |                                                             |

### Query parameters for `GET /tasks`

| Name       | Values                                       | Default                                    |
| ---------- | -------------------------------------------- | ------------------------------------------ |
| `status`   | `all`, `pending`, `completed`, `overdue`     | `all`                                      |
| `priority` | `Low`, `Medium`, `High`                      | any                                        |
| `search`   | text matched against the title               | none                                       |
| `sortBy`   | `createdAt`, `deadline`                      | `createdAt`                                |
| `order`    | `asc`, `desc`                                | `desc` for creation date, `asc` for deadline |

Tasks without a deadline are listed last when sorting by deadline.

### Examples

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Asha","email":"asha@example.com","password":"Secret123"}'

curl -X POST http://localhost:5000/api/tasks \
  -H "Authorization: Bearer YOUR_TOKEN" -H "Content-Type: application/json" \
  -d '{"title":"Write report","priority":"High","deadline":"2027-01-15T18:00:00.000Z"}'
```

Success: `{ "success": true, "task": { ... } }`
Error: `{ "success": false, "message": "...", "errors": [{ "field": "title", "message": "..." }] }`

Status codes: 200, 201, 400 (invalid input), 401 (not logged in), 404 (not found or not yours), 409 (email taken), 429 (too many failed logins), 500.

## Security measures

| Measure                | Implementation                                                  |
| ---------------------- | --------------------------------------------------------------- |
| Password storage       | bcrypt, 12 salt rounds                                          |
| Authentication         | HS256 JWT with expiry, secret from environment                  |
| Ownership              | every task query includes the authenticated user's id           |
| Mass assignment        | allow-list of editable fields; client `user` values are ignored |
| Input validation       | express-validator plus Mongoose schema rules                    |
| Query injection        | type checks, `sanitizeFilter`, escaped search text              |
| Brute force            | 20 failed auth attempts per 15 minutes per IP                   |
| HTTP hardening         | helmet headers, CORS allow-list, 20 kB body limit               |
| Information disclosure | same message for wrong email or password; generic 500 errors    |

### Known trade-offs (good viva answers)

- The token is kept in `localStorage`, which keeps deployment across two domains simple. Script injected through an XSS flaw could read it. React escapes output by default; a stricter design uses an `httpOnly` cookie with CSRF protection.
- Logout removes the token from the browser. The server does not keep a revocation list, so a copied token stays valid until it expires.
- Registration reveals whether an email is already used, so the user gets a clear message.

## Possible future enhancements

Pagination, password reset by email, profile editing, categories or tags, reminder emails, dark mode.
