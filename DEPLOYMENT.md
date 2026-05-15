# TaskFlow — Deployment Guide

This project is set up so **one Railway service hosts everything** — the API and the React app. There's NO separate frontend deployment, NO CORS issues, and NO separate `VITE_API_URL` to manage.

Total time: about 15 minutes.

---

## Before you start

You should already have:
- Tested the app locally (it works)
- A GitHub account
- A Railway account (sign in with GitHub at https://railway.app)
- A PostgreSQL database already created on Railway (from the local setup steps)

---

## STEP 1 — Push your code to GitHub

In Terminal, from your project folder:

```bash
cd ~/Desktop/taskflow
git init
git add .
git commit -m "feat: TaskFlow initial commit"
git branch -M main
```

Create a new public repo at https://github.com/new — name it `taskflow`. **Don't** add a README on GitHub; you already have one.

Copy the two `git remote add` and `git push` commands GitHub shows you, then run them. Example:

```bash
git remote add origin https://github.com/YOUR_USERNAME/taskflow.git
git push -u origin main
```

Refresh GitHub — your code is there.

---

## STEP 2 — Deploy on Railway (single service)

You should already have a Railway project with a **PostgreSQL** service running.

1. Open that Railway project.
2. Click **+ New** → **GitHub Repo** → select **taskflow**.
3. Railway auto-detects Node.js. **Leave the Root Directory BLANK** — this is a monorepo and Railway needs to see the root `package.json` to run the build script.
4. Click on the new service → **Variables** tab → add:

| Name | Value |
|---|---|
| `DATABASE_URL` | Click **Add Reference** → choose `Postgres.DATABASE_URL` |
| `JWT_SECRET` | Any random 32+ character string (e.g. `taskflow_secret_xK9mPqR4tZ7nL3vY8wH_2026`) |
| `NODE_ENV` | `production` |

5. Railway auto-triggers a deploy. Watch the **Deployments** tab. The build runs:
   - Installs server deps
   - Installs client deps
   - Builds the React app (creates `client/dist`)
   - Starts `node server/index.js`

   This takes about 3-4 minutes.

6. Once the deploy is green, go to **Settings** → scroll to **Networking** → click **Generate Domain**.

Railway gives you a URL like `https://taskflow-production-abcd.up.railway.app`.

7. **Open the URL.** You should see the TaskFlow login screen. Register an account and test.

The database schema applied automatically on first startup. No manual SQL pasting needed.

---

## Why this avoids the previous deployment problems

Your previous project had to deploy frontend and backend as separate Railway services, which meant:
- Two URLs to keep in sync
- `VITE_API_URL` env var had to be set on the frontend to point at the backend
- `CLIENT_URL` env var had to be set on the backend for CORS
- One typo and CORS errors would break everything

TaskFlow uses a **monorepo with one service**:
- The Express server (`server/index.js`) serves both `/api/*` requests AND the built React app from `/client/dist`
- The frontend calls `/api/...` (relative path) — works in dev (via Vite proxy) and prod (same origin)
- No CORS, no env var coordination, no two-service syncing

---

## Troubleshooting

### Build fails with "module not found"
Make sure both `server/package.json` and `client/package.json` are committed to git. Run `git status` locally — if either is listed as untracked, add and push it.

### Build succeeds but URL shows "Cannot GET /"
The frontend didn't build successfully. Check the **Deployments** tab → click the latest deploy → view the build logs. Look for errors during `npm run build` in the client folder.

### Login works but immediately fails
Make sure `JWT_SECRET` is set in Railway Variables. Without it, the server can't sign or verify tokens.

### Database errors on first load
Make sure `DATABASE_URL` references the Postgres service (use the "Add Reference" option, don't paste the URL manually). Also confirm `NODE_ENV=production` is set so SSL is enabled for the database connection.

### "Application failed to respond"
Check the **Deployments** logs. Look for the line `TaskFlow server running on port XXXX`. If you don't see it, the server crashed — the error will be in the logs above that line.

---

## Submission

Your submission needs:
- **Live URL:** the Railway-generated URL from Step 6
- **GitHub Repo:** the URL of your `taskflow` repo
- **README:** already included in your repo

Open the live URL in an incognito window to confirm it works for a fresh visitor.
