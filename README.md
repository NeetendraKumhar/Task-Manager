# TaskFlow: MERN Task Manager

A full stack task manager where each user registers, logs in and manages their own private tasks.

**Stack:** React (Vite), Tailwind CSS, React Router, Axios, Context API, Node.js, Express, MongoDB, Mongoose, JWT, bcrypt.js

![Dashboard](docs/screenshots/dashboard.png)

## Features

- Registration, login, logout and persistent login (JWT, bcrypt-hashed passwords)
- Protected routes on the frontend and authentication middleware on the backend
- Create, view, edit, delete (with confirmation) and complete tasks
- Dashboard: totals, pending, completed and overdue counts, progress bar, status overview, recent tasks and upcoming deadlines
- Status views (All, Pending, Completed, Overdue), title search, priority filter, sorting by deadline or creation date
- Automatic overdue detection
- Responsive layout for desktop, tablet and phone
- Loading, empty and error states, plus success and error notifications

## Requirements

| Tool    | Version                                                  |
| ------- | -------------------------------------------------------- |
| Node.js | 22.12 or newer (an LTS release), which includes npm       |
| MongoDB | A free Atlas cluster **or** MongoDB Community on your PC |

Check your Node version with `node -v`.

## Quick start

Unzip the project, open a terminal inside the `task-manager` folder and run:

```bash
# 1. Install all dependencies (root, backend and frontend)
npm run install:all

# 2. Create backend/.env with a random JWT secret
npm run setup
```

**3. Connect MongoDB.** Open `backend/.env` and set `MONGO_URI`. The default points to a local MongoDB. For Atlas, follow [docs/MONGODB.md](docs/MONGODB.md).

```bash
# 4. Start the API and the website together
npm run dev
```

Open **http://localhost:5173**, create an account and start adding tasks.

The API runs on http://localhost:5000. Visit http://localhost:5000/api/health to confirm the database is connected.

### Running the two parts separately

```bash
cd backend && npm run dev      # terminal 1
cd frontend && npm run dev     # terminal 2
```

## Environment variables

### `backend/.env`

| Variable         | Required | Description                                                       | Default                 |
| ---------------- | -------- | ----------------------------------------------------------------- | ----------------------- |
| `MONGO_URI`      | Yes      | MongoDB connection string                                         | local database          |
| `JWT_SECRET`     | Yes      | Random string, at least 32 characters (`npm run setup` makes one) | none                    |
| `JWT_EXPIRES_IN` | No       | Login lifetime                                                    | `7d`                    |
| `PORT`           | No       | API port                                                          | `5000`                  |
| `NODE_ENV`       | No       | `development` or `production`                                     | `development`           |
| `CLIENT_URL`     | No       | Allowed frontend origin(s), comma separated                       | `http://localhost:5173` |
| `TRUST_PROXY`    | No       | Number of reverse proxies in front of the API                     | `0`                     |

### `frontend/.env` (optional)

| Variable            | Description                               | Default                 |
| ------------------- | ----------------------------------------- | ----------------------- |
| `VITE_API_URL`      | API base URL used by the browser          | `/api`                  |
| `VITE_PROXY_TARGET` | Where the dev server forwards `/api` calls | `http://localhost:5000` |

## Scripts (run from the project root)

| Command               | What it does                                      |
| --------------------- | ------------------------------------------------- |
| `npm run install:all` | Installs every dependency                         |
| `npm run setup`       | Creates `backend/.env`                            |
| `npm run dev`         | Starts backend and frontend with auto reload      |
| `npm test`            | Runs the API tests (needs MongoDB, see below)     |
| `npm run build`       | Installs and builds for single-server deployment  |
| `npm start`           | Starts the API                                    |

## Tests

```bash
npm test
```

The tests cover authentication, validation, CRUD, filtering, sorting, statistics, ownership checks and rate limiting. They use `mongodb://127.0.0.1:27017/taskmanager_test` and **delete that database** before and after running. To use another server, set `MONGO_URI_TEST`; the database name must contain `test`.

```bash
# macOS / Linux
MONGO_URI_TEST="mongodb+srv://USER:PASSWORD@cluster0.xxxxx.mongodb.net/taskmanager_test" npm test
```

```powershell
# Windows PowerShell
$env:MONGO_URI_TEST="mongodb+srv://USER:PASSWORD@cluster0.xxxxx.mongodb.net/taskmanager_test"; npm test
```

## Project structure

```
task-manager/
├── backend/
│   ├── config/        environment and database connection
│   ├── controllers/   request handling logic
│   ├── middleware/    auth, validation, rate limit, errors
│   ├── models/        User and Task schemas
│   ├── routes/        API routes
│   ├── scripts/       .env setup
│   ├── tests/         API tests
│   ├── utils/         small helpers
│   ├── app.js         Express app
│   └── server.js      entry point
├── frontend/
│   └── src/
│       ├── assets/     logo
│       ├── components/ ui, layout, routing, tasks, dashboard
│       ├── context/    auth and task state
│       ├── hooks/      reusable hooks
│       ├── pages/      one file per screen
│       ├── services/   Axios API calls
│       ├── utils/      dates, validation, constants
│       ├── App.jsx     routes
│       └── main.jsx    entry point
└── docs/              architecture, MongoDB, deployment
```

## Documentation

- [Architecture, database design and API](docs/ARCHITECTURE.md)
- [Connecting MongoDB](docs/MONGODB.md)
- [Deployment](docs/DEPLOYMENT.md)
- [Complete source code, file by file](docs/CODE_REFERENCE.md)

## Troubleshooting

| Problem                                    | Fix                                                                                              |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------ |
| `Missing environment variable(s)`          | Run `npm run setup`                                                                              |
| `Could not connect to MongoDB`             | See the error table in [docs/MONGODB.md](docs/MONGODB.md)                                        |
| `EADDRINUSE` on port 5000 (common on macOS) | Set `PORT=5001` in `backend/.env` and create `frontend/.env` with `VITE_PROXY_TARGET=http://localhost:5001` |
| Port 5173 already in use                   | Vite picks the next port; the app still works in development                                     |
| "Could not reach the server" in the app    | Make sure the backend terminal shows `API running`                                               |
| "Too many failed attempts"                 | Wait 15 minutes, or restart the backend during development                                       |
