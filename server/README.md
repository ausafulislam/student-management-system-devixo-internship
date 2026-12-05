# EduCloud - Backend API

The server side of EduCloud, a role-based Student Management System with separate Admin and Student portals. Built with Node.js, Express, MongoDB, Mongoose, Zod, and JWT.

## Features

- Role-based authentication (`admin` and `student` portals, no public signup)
- Admin student directory CRUD, search, pagination, stats, and one-time credential issuance
- Student portal scoped strictly to the authenticated student (`GET /api/student/me`, `/class`, `/timetable`, `/attendance`)
- Class sections CRUD and student roster assignment
- Weekly timetable scheduling with class and room overlap conflict detection
- Daily class attendance marking (present, absent, late, leave) and attendance percentage summaries
- Session invalidation via `tokenVersion` on Student ID change or password reset

## Requirements

- Node.js 20 or newer and npm
- A MongoDB database (local or Atlas)
- If using Atlas, allow your IP under Network Access

## Setup

1. Open the server folder:

   ```bash
   cd server
   ```

2. Install packages:

   ```bash
   npm install
   ```

3. Create your settings file:

   ```bash
   cp .env.example .env
   ```

4. Fill in `.env`:

   | Key | What it means |
   |---|---|
   | `NODE_ENV` | `development` or `production` |
   | `PORT` | Port the server uses (`5000` by default) |
   | `MONGODB_URL` | Your MongoDB connection string |
   | `JWT_SECRET` | A long random secret (32+ characters) |
   | `JWT_EXPIRES_IN` | How long a login lasts (for example `7d`) |
   | `CLIENT_URL` | Allowed frontend origin(s), comma-separated |
   | `SEED_ADMIN_NAME` | Name for the seeded administrator |
   | `SEED_ADMIN_EMAIL` | Email for the seeded administrator |
   | `SEED_ADMIN_PASSWORD` | Admin password (8+ characters) |

   > If a password contains `#` or spaces, wrap it in single quotes:
   > `SEED_ADMIN_PASSWORD='my#secret'`

5. Seed the initial admin and sample students (safe to run again):

   ```bash
   npm run seed
   ```

6. If upgrading existing student records from an earlier schema, preview and apply account linking:

   ```bash
   npm run migrate:students -- --dry-run
   npm run migrate:students -- --apply
   ```

7. Start the server:

   ```bash
   npm run dev
   ```

   Check `http://localhost:5000/api/health` for `{"status":"ok"}`.

## Vercel Deployment

Deploy the `server` folder as its own Vercel project with Root Directory set to `server`:

- `NODE_ENV=production`
- `MONGODB_URL`
- `JWT_SECRET`
- `JWT_EXPIRES_IN=7d`
- `CLIENT_URL` (your deployed frontend URL)

## API Routes

Base URL: `/api`

### Auth
| Method | Path | Access | Notes |
|---|---|---|---|
| GET | `/health` | Public | Server health check |
| POST | `/auth/login` | Public | Role-aware login (`role: 'admin' \| 'student'`) |
| GET | `/auth/me` | Authenticated | Returns `{ user, student }` |

### Students (Admin only)
| Method | Path | Notes |
|---|---|---|
| GET | `/students` | List, search, filter, paginate students |
| GET | `/students/stats` | Institutional dashboard counts and recent records |
| GET | `/students/:id` | Single student with linked account & class info |
| POST | `/students` | Create student and auto-link student login account |
| PUT | `/students/:id` | Update student (editing `studentId` syncs username & bumps `tokenVersion`) |
| PUT | `/students/:id/credentials` | Set or reset student password (returns plaintext once) |
| DELETE | `/students/:id` | Delete student and linked user account |

### Classes (Admin only)
| Method | Path | Notes |
|---|---|---|
| GET | `/classes` | List and filter classes with enrolled counts |
| GET | `/classes/:id` | Class details and assigned student roster |
| POST | `/classes` | Create class section |
| PUT | `/classes/:id` | Update class section |
| PUT | `/classes/:id/assign` | Assign a student to the class |
| DELETE | `/classes/:id/assign/:studentId` | Unassign a student from the class |
| DELETE | `/classes/:id` | Delete class and unassign its students |

### Timetable (Admin only)
| Method | Path | Notes |
|---|---|---|
| GET | `/timetable` | List weekly schedule entries (`classId`, `dayOfWeek`) |
| POST | `/timetable` | Create slot with class and room overlap validation |
| PUT | `/timetable/:id` | Update slot with overlap validation |
| DELETE | `/timetable/:id` | Delete slot |

### Attendance (Admin only)
| Method | Path | Notes |
|---|---|---|
| GET | `/attendance/sheet` | Load class roster + existing marks for `classId` and `date` |
| PUT | `/attendance/mark` | Bulk upsert attendance (`present`, `absent`, `late`, `leave`) once per class/date |
| GET | `/attendance/summary` | Attendance totals and per-student rate by class and date range |

### Student Portal (Student role only, scoped by `req.user`)
| Method | Path | Notes |
|---|---|---|
| GET | `/student/me` | Own student profile and linked class |
| GET | `/student/class` | Own assigned class info |
| GET | `/student/timetable` | Own assigned class weekly schedule |
| GET | `/student/attendance` | Own daily attendance history and overall percentage |

## Security Rules

- No public registration route (`/auth/register` is disabled).
- Admin accounts are provisioned via database/seed only.
- Student login usernames follow `<STUDENT_ID>@student.educloud`.
- Passwords are stored bcrypt hashed; newly generated/reset passwords are returned once to the admin and never stored in plaintext.

## Commands

```bash
npm run dev              # start with nodemon
npm start                # start normally
npm run seed             # seed admin and demo student records
npm run migrate:students # inspect or link legacy student accounts
```
