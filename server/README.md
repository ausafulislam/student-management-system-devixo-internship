# 🎓 EduCloud - Backend API

The server side of EduCloud, a simple student management system. It handles
accounts, student records, dashboard numbers, and admin-only deletes.

Built with Node.js, Express, MongoDB, and JWT.

## ✅ What it does

- Create an account and log in
- View and manage student records
- Search, filter, and paginate the student list
- Show dashboard numbers
- Delete a student (admins only)

## 🧰 What you need

- Node.js 20 or newer and npm
- A MongoDB database (local or Atlas)
- If using Atlas, allow your IP under **Network Access**

## 🚀 Setup

1. Open the server folder:

   ```powershell
   cd server
   ```

2. Install packages:

   ```powershell
   npm install
   ```

3. Create your settings file:

   ```powershell
   Copy-Item .env.example .env
   ```

4. Fill in `.env`:

   | Key | What it means |
   |---|---|
   | `NODE_ENV` | `development` or `production` |
   | `PORT` | Port the server uses (5000 by default) |
   | `MONGODB_URL` | Your MongoDB connection string |
   | `JWT_SECRET` | A long random secret (32+ characters) |
   | `JWT_EXPIRES_IN` | How long a login lasts (for example `7d`) |
   | `CLIENT_URL` | The frontend address |
   | `SEED_ADMIN_NAME` | Name for the first admin |
   | `SEED_ADMIN_EMAIL` | Email for the first admin |
   | `SEED_ADMIN_PASSWORD` | Admin password (8+ characters) |

   > If a password contains `#` or spaces, wrap it in single quotes:
   > `SEED_ADMIN_PASSWORD='my#secret'`

5. Create the first admin and demo students (safe to run again):

   ```powershell
   npm run seed
   ```

6. Start the server:

   ```powershell
   npm run dev
   ```

   You should see `MongoDB connected` and `Server running on port 5000`.

7. Check it is alive: open `http://localhost:5000/api/health`.
   You should see `{"status":"ok"}`.

## Vercel

Deploy the `server` folder as its own Vercel project.

1. Create a new Vercel project and set the Root Directory to `server`.
2. Add these environment variables:
   - `NODE_ENV=production`
   - `MONGODB_URL`
   - `JWT_SECRET`
   - `JWT_EXPIRES_IN=7d`
   - `CLIENT_URL=https://sms-frontend-devixo-internship.vercel.app`
3. Deploy and open `https://<backend>.vercel.app/api/health`.

The included `vercel.json` sends every `/api/...` path to the Express function.

Do not set `PORT`; the serverless function does not listen on a port.
Do not add `SEED_ADMIN_*` variables.

## 📚 API routes

Base URL: `http://localhost:5000/api`

| Method | Path | Who | What it does |
|---|---|---|---|
| GET | `/health` | anyone | Is the server awake? |
| POST | `/auth/register` | anyone | Create an account |
| POST | `/auth/login` | anyone | Log in and get a token |
| GET | `/auth/me` | logged in | Your profile |
| GET | `/students` | logged in | List and search students |
| GET | `/students/stats` | logged in | Dashboard numbers |
| GET | `/students/:id` | logged in | One student |
| POST | `/students` | logged in | Add a student |
| PUT | `/students/:id` | logged in | Edit a student |
| DELETE | `/students/:id` | admin only | Remove a student |

After login, send the token with protected requests:

```
Authorization: Bearer <token>
```

## 🔐 The rules

- Passwords are at least **8 characters**.
- New accounts are always normal users.
- Normal users can view, add, and edit students.
- Only admins can delete students.
- Emails must be unique.
- Student IDs look like `STU-2026-0001` and are created by the server.

## 🗂️ Project layout

`config/` settings and database · `models/` data shapes · `controllers/` route logic
· `routes/` URLs · `middleware/` login and errors · `validators/` input rules
· `utils/` helpers (tokens, student IDs, seed)

## 📜 Commands

```powershell
npm run dev    # start with auto-restart
npm start      # start normally
npm run seed   # create the first admin and demo students
```

## ⚠️ Keep it safe

- Never commit `.env`. It is already ignored.
- Never share `JWT_SECRET` or your database password.
- Use a strong admin password.
