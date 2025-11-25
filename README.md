# Daily Spend Tracker

Simple mobile-friendly daily spending tracker built with Express, EJS, and PostgreSQL. Includes GitHub OAuth and a local admin override login.

**Prompts used to create the project**
1) create a mobile-friendly web app in using NodeJS, Postgres to record daily spending, with OAuth authentication with GitHub and a overriding username & password
2) save the project to "E:\codeWork\NodeJS_Stuff\copilot-spend-tracker" folder
3) generate a markup file for this project with implementation & deployment instructions
4) initialize a git repo with user.name = "Lalama1982" & user.email = "lalamaesp@gmail.
    com"
5) add the remote origin "https://github.com/Lalama1982/NodeJs_Stuff-copilot_spend_tracker.git" & push

**Quick Overview**
- **Repo root:** `.`
- **Main server:** `server.js`
- **DB helper:** `db.js`
- **Views:** `views/` (EJS)
- **Static assets:** `public/`
- **Migrations:** `migrations/001_init.sql`

**Quick Start (Windows cmd)**
- **Install dependencies:**

  ```cmd
  cd \path\to\project
  npm install
  ```

- **Create a `.env` file** (see the Environment section below). Example `.env`:

  ```text
  PORT=3000
  DATABASE_URL=postgres://user:password@localhost:5432/spendtracker
  SESSION_SECRET=change_this_secret
  GITHUB_CLIENT_ID=your_github_client_id
  GITHUB_CLIENT_SECRET=your_github_client_secret
  GITHUB_CALLBACK_URL=http://localhost:3000/auth/github/callback
  ADMIN_USERNAME=admin
  ADMIN_PASSWORD=secretpass
  ```

- **Initialize the database** (run the migration SQL). If you have `psql` on PATH you can run:

  ```cmd
  psql "<YOUR_CONNECTION_STRING>" -f migrations\001_init.sql
  ```

  Or, if you exported `DATABASE_URL` into your shell first (PowerShell/cmd variations may differ), use:

  ```cmd
  psql "%DATABASE_URL%" -f migrations\001_init.sql
  ```

- **Start the app**

  ```cmd
  npm run start
  ```

  For development with the `dev` script note: `package.json` defines `dev` as `NODE_ENV=development node server.js` which is a POSIX-style env assignment. On Windows `cmd.exe` use a syntax like:

  ```cmd
  set NODE_ENV=development&& node server.js
  ```

**Environment Variables**
- **PORT:** port to bind (default `3000`).
- **DATABASE_URL:** PostgreSQL connection string (required in production).
- **SESSION_SECRET:** secret for express-session (defaults to `secretdev` when unset — change for production).
- **GITHUB_CLIENT_ID / GITHUB_CLIENT_SECRET / GITHUB_CALLBACK_URL:** for GitHub OAuth sign-in.
- **ADMIN_USERNAME / ADMIN_PASSWORD:** optional local override admin login (creates a user record if needed).

**Database**
- The project uses PostgreSQL. Schema is in `migrations/001_init.sql` and creates `users` and `expenses` tables. The session store uses `connect-pg-simple` which will create its session table automatically if needed.

**App Behavior**
- Public pages: `/` and `/login`.
- GitHub OAuth: start at `/auth/github`.
- Local override admin login: submit credentials to `/login` (POST).
- Authenticated dashboard: `/dashboard`.
- API endpoint for expenses: `GET /api/expenses` (requires authentication).

**Deployment Notes**
General recommendations before deploying:
- Always set `SESSION_SECRET` to a strong random value.
- Use a managed PostgreSQL service (Heroku Postgres, Render Postgres, Azure Database for PostgreSQL, Amazon RDS, etc.).
- Do not commit your `.env` to source control.

Heroku (example)
- Create an app and set config vars in Heroku dashboard or CLI:

  ```cmd
  heroku create your-app-name
  heroku config:set DATABASE_URL="<your_database_url>"
  heroku config:set SESSION_SECRET="<strong-secret>" GITHUB_CLIENT_ID="..." GITHUB_CLIENT_SECRET="..."
  git push heroku main
  ```

- Heroku will run `npm start` by default. If you need an explicit `Procfile`, add `Procfile` with:

  ```text
  web: node server.js
  ```

Render / Generic Docker Host
- Build a Docker image (not included here) or deploy using Render's Node service and set the same environment variables.

Azure App Service
- Use the App Service or Azure Static Web Apps for Node. Set the environment variables in the App Service settings and deploy via `az webapp up` or CI pipeline.

**Security & Operational Tips**
- Use HTTPS in production and ensure `GITHUB_CALLBACK_URL` uses `https://`.
- Rotate `SESSION_SECRET` when needed and protect it in a secrets manager.
- Limit CORS or serve behind a proxy if exposing APIs.

**Troubleshooting**
- If login fails: check `GITHUB_CLIENT_ID`/`SECRET` and `GITHUB_CALLBACK_URL` match the GitHub OAuth App settings.
- If DB connection fails: verify `DATABASE_URL` and that the DB accepts connections from the host.
- If sessions aren't persisting: ensure the DB user has privileges and `connect-pg-simple` created its session table (it will create it automatically by default).

**Files of interest**
- `server.js`: Express app and routes.
- `db.js`: PostgreSQL pool helper used via `DATABASE_URL`.
- `migrations/001_init.sql`: DB schema to initialize.

**Next steps (suggested)**
- Add `nodemon` as a dev dependency for a smoother development loop.
- Add a small migration runner (npm script) or use a migration tool like `node-pg-migrate` or `knex` for production schema management.

If you want, I can:
- Add a `Procfile` and example `Dockerfile` for a production deploy.
- Add a simple npm migration script to run `migrations/*.sql` from `package.json`.

---
Generated by your pairing assistant — README added to project root as `README.md`.
