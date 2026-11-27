# Deployment

Use **MongoDB Atlas** for the database (see [MONGODB.md](MONGODB.md)). Then pick one of the two setups. Menu names on hosting sites may change slightly.

## Before you start

1. Push the project to a GitHub repository. `.gitignore` already excludes `.env` and `node_modules`.

   ```bash
   git init
   git add .
   git commit -m "Task manager application"
   git branch -M main
   git remote add origin https://github.com/YOUR_NAME/task-manager.git
   git push -u origin main
   ```

2. Generate a **new** JWT secret for production:

   ```bash
   node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
   ```

## Option 1: One service on Render (simplest)

Express serves both the API and the built React app, so there is one URL and no CORS setup.

1. On https://render.com choose **New → Web Service** and connect the repository.
2. Settings:

   | Setting           | Value           |
   | ----------------- | --------------- |
   | Root Directory    | leave empty     |
   | Runtime           | Node            |
   | Build Command     | `npm run build` |
   | Start Command     | `npm start`     |
   | Health Check Path | `/api/health`   |

3. Environment variables:

   | Name          | Value                                                              |
   | ------------- | ------------------------------------------------------------------ |
   | `NODE_ENV`    | `production`                                                       |
   | `MONGO_URI`   | your Atlas connection string                                       |
   | `JWT_SECRET`  | the new secret                                                     |
   | `TRUST_PROXY` | `1`                                                                |
   | `CLIENT_URL`  | your service URL, for example `https://your-app.onrender.com`      |

   Do not set `PORT`; Render provides it.

4. **Allow Render in Atlas.** In the Render service page open **Connect → Outbound**, copy the IP ranges and add each one to the Atlas IP access list. (Allowing `0.0.0.0/0` also works for a student demo but opens the database to every address, so a strong password is essential.)
5. Deploy and open the service URL.

## Option 2: Frontend on Vercel, backend on Render

### Backend (Render)

| Setting        | Value         |
| -------------- | ------------- |
| Root Directory | `backend`     |
| Build Command  | `npm install` |
| Start Command  | `npm start`   |

Set the same environment variables as above, and allow Render's outbound IPs in Atlas. Note the backend URL, then check `https://your-backend.onrender.com/api/health`.

### Frontend (Vercel)

1. On https://vercel.com choose **Add New → Project** and import the repository.
2. Set **Root Directory** to `frontend`. The framework preset should be **Vite** (build `npm run build`, output `dist`).
3. Add the environment variable:

   ```
   VITE_API_URL=https://your-backend.onrender.com/api
   ```

4. Deploy and copy the site URL.

`frontend/vercel.json` already makes page refreshes work on routes such as `/tasks`. For Netlify, use base directory `frontend`, build command `npm run build`, publish directory `frontend/dist`; the included `public/_redirects` file does the same job.

### Connect the two

On Render set `CLIENT_URL` to the exact Vercel address (with `https://`, no trailing slash) and redeploy. `VITE_API_URL` is read at **build time**, so redeploy the frontend whenever you change it.

## Free plan behaviour

A free Render web service goes to sleep after 15 minutes without traffic and takes about a minute to wake. Open the site a few minutes before a demo or viva.

## Run the production build on your own computer

```bash
npm run build
```

Set `NODE_ENV=production` in `backend/.env`, run `npm start`, and open http://localhost:5000. Change it back to `development` afterwards.

## Final checklist

- [ ] `/api/health` reports `connected`
- [ ] Register, log in and log out work
- [ ] Create, edit, complete and delete a task
- [ ] Refreshing `/tasks` does not show a 404
- [ ] A second account cannot see the first account's tasks

## Deployment problems

| Symptom                              | Fix                                                                                   |
| ------------------------------------ | ------------------------------------------------------------------------------------- |
| CORS error in the browser console    | `CLIENT_URL` must exactly match the frontend address                                  |
| Frontend calls `/api` on Vercel      | `VITE_API_URL` is missing; add it and redeploy                                        |
| Server exits at start                | Check the logs for a missing variable or a MongoDB connection error                   |
| `vite: not found` during build       | Use the build command `npm run build`, which installs the build tools                 |
