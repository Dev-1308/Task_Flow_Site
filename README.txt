================================================================================
                    TASKFLOW — WHERE WORK FLOWS
                    A Full-Stack Team Task Manager
================================================================================

A collaborative web app where teams create projects, assign tasks, and track
progress on a drag-and-drop Kanban board with role-based access.


--------------------------------------------------------------------------------
FEATURES
--------------------------------------------------------------------------------

  - JWT authentication with two roles: Admin and Member
  - Projects with member management (add/remove by email)
  - Tasks with priority, due date, assignee, and four statuses
  - Drag-and-drop Kanban board (To Do / In Progress / Review / Done)
  - Live dashboard with KPIs, status distribution, project progress,
    overdue alerts, and an activity feed
  - Auto-detection of overdue tasks
  - Activity log for every task change
  - Dark and light theme (persistent)
  - Fully responsive
  - Toast notifications for every action


--------------------------------------------------------------------------------
TECH STACK
--------------------------------------------------------------------------------

FRONTEND:    React 18, Vite 5, Tailwind CSS 3, TanStack Query v5,
             Zustand, React Router DOM v6, Axios, lucide-react, @dnd-kit,
             react-hot-toast

BACKEND:     Node.js, Express.js, PostgreSQL, JWT, bcrypt,
             express-validator, helmet, cors, morgan

DEPLOYMENT:  Railway (single service hosts BOTH the API and the React app)


--------------------------------------------------------------------------------
KEY ARCHITECTURE — IMPORTANT
--------------------------------------------------------------------------------

This project is set up as a SINGLE-SERVICE DEPLOYMENT on Railway. The Express
server serves BOTH the API endpoints and the built React frontend from the
same origin. This means:

  - One Railway service, one URL — no separate frontend/backend deployments
  - No CORS issues — same origin in production
  - No VITE_API_URL environment variable needed — the client just calls /api
  - The PostgreSQL schema runs automatically on first server startup
  - No manual SQL pasting required

This avoids all the integrity problems that come from deploying frontend and
backend separately.


--------------------------------------------------------------------------------
PROJECT STRUCTURE
--------------------------------------------------------------------------------

  taskflow/
  +-- package.json              <-- Root orchestrator (build + start scripts)
  +-- railway.json              <-- Railway build/start config
  +-- README.txt
  +-- DEPLOYMENT.md
  +-- .gitignore
  |
  +-- server/                   <-- Express backend
  |   +-- index.js              <-- Entry point (also serves static frontend)
  |   +-- package.json
  |   +-- .env.example
  |   +-- src/
  |       +-- db/
  |       |   +-- schema.sql    <-- Auto-applied on startup
  |       |   +-- index.js
  |       |   +-- init.js
  |       +-- middleware/
  |       +-- controllers/
  |       +-- routes/
  |
  +-- client/                   <-- React + Vite frontend
      +-- package.json
      +-- index.html
      +-- vite.config.js        <-- /api proxy for local dev
      +-- tailwind.config.js
      +-- public/favicon.svg
      +-- src/
          +-- main.jsx
          +-- App.jsx
          +-- index.css
          +-- api/axios.js      <-- baseURL: '/api' (works in dev and prod)
          +-- components/
          +-- pages/
          +-- store/


--------------------------------------------------------------------------------
LOCAL SETUP — RUN IT ON YOUR LAPTOP
--------------------------------------------------------------------------------

PREREQUISITES:
  - Node.js 18 or higher  (https://nodejs.org)
  - Git                    (https://git-scm.com)
  - A PostgreSQL database (use Railway's free hosted DB — easiest)


STEP 1: Save the project on your Desktop
  Place the entire 'taskflow' folder on your Desktop.


STEP 2: Get a free PostgreSQL database from Railway
  - Go to https://railway.app and sign in with GitHub
  - Click "New Project" -> "Empty Project"
  - Inside the project, click "+ New" -> "Database" -> "Add PostgreSQL"
  - Wait 30 seconds. Click the Postgres service -> "Variables" tab
  - Click the eye icon next to DATABASE_URL to reveal it -> COPY this value


STEP 3: Configure the backend
  Open Terminal:

    cd ~/Desktop/taskflow/server
    cp .env.example .env

  Open the new .env file and replace the values:

    DATABASE_URL=<paste the URL you copied in Step 2>
    JWT_SECRET=any_random_string_at_least_32_chars_long_for_taskflow_2026
    PORT=5000
    NODE_ENV=development


STEP 4: Install dependencies (BOTH backend and frontend)
  Open Terminal and run from the project root:

    cd ~/Desktop/taskflow
    cd server && npm install
    cd ../client && npm install

  This takes about 2 minutes total.


STEP 5: Start the backend
  In Terminal:

    cd ~/Desktop/taskflow/server
    npm run dev

  You should see:
    TaskFlow server running on port 5000
    Database schema already initialized   (or "Schema applied successfully" on first run)

  Leave this terminal running.


STEP 6: Start the frontend (NEW terminal window — Cmd+T)
  Open a new terminal tab and run:

    cd ~/Desktop/taskflow/client
    npm run dev

  You should see:
    VITE v5.x.x ready
    Local: http://localhost:5173


STEP 7: Open the app
  Visit http://localhost:5173 in your browser.

  - Click "Create an account"
  - Register as an Admin
  - Create a project
  - Add a task with a priority and due date
  - Drag the task between Kanban columns
  - Toggle the theme in the sidebar

  If all of that works, you're ready to deploy.


--------------------------------------------------------------------------------
DEPLOYMENT — PUSH TO GITHUB + DEPLOY ON RAILWAY
--------------------------------------------------------------------------------

See DEPLOYMENT.md for the detailed walkthrough. Quick summary:

  1. Push to GitHub:
       cd ~/Desktop/taskflow
       git init
       git add .
       git commit -m "feat: TaskFlow initial commit"
       git remote add origin https://github.com/YOUR_USERNAME/taskflow.git
       git branch -M main
       git push -u origin main

  2. Railway:
       - Open your existing project (the one with PostgreSQL from Step 2)
       - Click "+ New" -> "GitHub Repo" -> select taskflow
       - The repo is detected as a Node app
       - DO NOT set a root directory — leave it blank (it's a monorepo)
       - Variables tab -> add:
            DATABASE_URL  -> click "Add Reference" -> Postgres.DATABASE_URL
            JWT_SECRET    -> any random 32+ char string
            NODE_ENV      -> production
       - Wait for the build to finish (~3-4 min)
       - Settings -> Networking -> Generate Domain
       - Open the URL. Done.

  Because this is a single service:
    - The frontend and backend deploy together
    - No separate Vercel setup
    - No VITE_API_URL configuration
    - No CORS issues
    - The schema runs automatically on startup


--------------------------------------------------------------------------------
API ENDPOINTS
--------------------------------------------------------------------------------

AUTH:
  POST   /api/auth/register
  POST   /api/auth/login
  GET    /api/auth/me                       [auth]
  PUT    /api/auth/me                       [auth]

PROJECTS:
  GET    /api/projects                      [auth]
  POST   /api/projects                      [auth]
  GET    /api/projects/:id                  [auth]
  PUT    /api/projects/:id                  [auth]
  DELETE /api/projects/:id                  [auth]
  POST   /api/projects/:id/members          [auth]
  DELETE /api/projects/:id/members/:userId  [auth]

TASKS:
  GET    /api/tasks/project/:projectId      [auth]
  POST   /api/tasks/project/:projectId      [auth]
  GET    /api/tasks/:id                     [auth]
  PUT    /api/tasks/:id                     [auth]
  PATCH  /api/tasks/:id/status              [auth]
  PATCH  /api/tasks/:id/assign              [auth]
  DELETE /api/tasks/:id                     [auth]

DASHBOARD:
  GET    /api/dashboard/stats               [auth]
  GET    /api/dashboard/my-tasks            [auth]

UTILITY:
  GET    /api/health


--------------------------------------------------------------------------------
DATABASE SCHEMA (5 tables)
--------------------------------------------------------------------------------

  USERS            id, name, email, password_hash, role, avatar_color, created_at
  PROJECTS         id, name, description, owner_id, created_at
  PROJECT_MEMBERS  id, project_id, user_id, role, joined_at  (junction)
  TASKS            id, title, description, status, priority, due_date,
                   project_id, assignee_id, created_by, created_at, updated_at
  ACTIVITY_LOGS    id, user_id, project_id, task_id, action, details, created_at


--------------------------------------------------------------------------------
ENVIRONMENT VARIABLES
--------------------------------------------------------------------------------

  DATABASE_URL  PostgreSQL connection string
  JWT_SECRET    Random 32+ character string for signing JWTs
  PORT          Port (default 5000 locally; Railway sets this automatically)
  NODE_ENV      'development' locally, 'production' on Railway

Note: NO VITE_API_URL is needed. The frontend uses relative '/api' paths,
which work via Vite proxy in dev and same-origin in production.


--------------------------------------------------------------------------------
TROUBLESHOOTING
--------------------------------------------------------------------------------

"Database connection error" locally
  - Make sure your .env file in the server folder has DATABASE_URL set
  - Make sure the URL is the PUBLIC URL from Railway (not the internal one)

"npm install" fails
  - Run: npm install --legacy-peer-deps

Frontend shows blank page locally
  - Check both terminals are running (backend + frontend)
  - Open browser DevTools console to see errors

Login works but immediately bounces to /login
  - Clear browser localStorage: DevTools -> Application -> Local Storage -> Clear

After deploying to Railway, app shows "Cannot GET /"
  - The build may not have completed — check the Railway "Deployments" tab
  - The /client/dist folder must exist for the server to serve the frontend


--------------------------------------------------------------------------------
LICENSE
--------------------------------------------------------------------------------

MIT — free to use, modify, and distribute.

================================================================================
                    TaskFlow — Where work flows.
================================================================================
