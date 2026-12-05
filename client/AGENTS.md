# AGENTS.md

Instructions for any AI coding agent working on this repository. Read this file fully before writing code. Follow it strictly.

---

## 1. Project Overview

**Name:** EduCloud, a Student Management System
**Context:** Devixo Solutions Web Development Internship, Task 03 (Week 3)
**Goal:** A complete full stack Student Management System with authentication, student CRUD, a dashboard, and permanent database storage.
**Stack (Option 2):** React, Node.js, Express, MongoDB
**Build order:** Phase 1 Frontend (with mock data), Phase 2 Backend, Phase 3 Integration, Bonus, Deploy, Submission.

### Required features
- **Authentication:** Register, Login, Logout
- **Student module:** Add, Edit, Delete, Search, View Details
- **Dashboard:** Total Students, Recent Registrations, Search Bar, Statistics Cards
- **Database:** All student records stored permanently in MongoDB
- **UI:** Responsive design, professional dashboard, form validation, loading indicators
- **Bonus:** Pagination and role-based login (Admin / User)

### Current repo state (at time of writing)
- `client/`: default Vite + React 19 scaffold (stock template, must be cleaned)
- `server/`: empty scaffold. Installed: express, mongoose, bcryptjs, jsonwebtoken, cors, dotenv. Scripts: `dev` (nodemon), `start`. Folders `config/ controllers/ middleware/ models/ routes/ utils/` exist but are empty. `server.js` is empty. `.env` has only `MONGODB_URL`.

---

## 2. Golden Rules

1. Frontend first with mock data, then backend, then connect them. Do not change page code when swapping mock services for real API calls.
2. Use **JavaScript (ES modules)**, not TypeScript, unless told otherwise.
3. Use **shadcn/ui** components for all UI primitives. Do not install another component library.
4. Follow the **EduCloud design system** (section 4) exactly. Do not invent colors, fonts, or radii.
5. **Light mode only.** No dark mode, no theme toggle.
6. Keep code clean, small, and readable. One responsibility per file.
7. Never commit secrets. `.env` stays in `.gitignore`. Provide `.env.example`.
8. Never use the em dash character in any text, UI copy, comments, or docs.
9. Validate on the client AND the server. The server is the source of truth for security.
10. Every async UI action needs a loading state and an error state.
11. Ask before adding a new dependency that is not listed here.
12. Make small commits with clear messages (`feat: add login page`).

---

## 3. Tech Stack

### Frontend (`client/`)
- Vite + React 19 (JavaScript)
- Tailwind CSS v4 via `@tailwindcss/vite`
- shadcn/ui (Radix based, copied into `src/components/ui`)
- react-router-dom
- axios
- react-hook-form + zod + @hookform/resolvers
- lucide-react (icons)
- sonner (toasts, via shadcn)
- Font: Inter (Google Fonts or `@fontsource-variable/inter`)

### Backend (`server/`)
- Node.js + Express (ES modules)
- MongoDB + Mongoose
- bcryptjs (password hashing)
- jsonwebtoken (JWT auth)
- cors, dotenv
- nodemon (dev)
- Recommended additions (ask first): `express-validator` or `zod`, `helmet`, `morgan`

### Deployment
- Frontend: Vercel
- Backend: Vercel
- Database: MongoDB Atlas

---

## 4. Design System: EduCloud (Academic SaaS)

A minimal, **light-only** sage and white system. Corporate / Modern Minimalism. Restrained, organized, high craft. No dark panels, no heavy shadows, no glassmorphism, no decorative gradients, no clutter. Generous whitespace, tabular numbers, clear hierarchy.

### 4.1 Colors

| Token | Hex | Use |
|---|---|---|
| primary | `#3EA03F` | Primary actions, active nav, key chart series |
| on-primary | `#0D170F` | Text on primary |
| primary-hover | `#24892B` | Primary hover |
| primary-container | `#AFFBB0` | Selected highlights, active badges, positive trend pills |
| on-primary-container | `#002203` | Text on primary-container |
| secondary | `#74B876` | Secondary chart series, subtle accents |
| background | `#F3FBF4` | App canvas (outer page) |
| surface | `#FFFFFF` | Sidebar, navbar, cards, modals, tables |
| surface-variant | `#EAF0EB` | Input fills, hover states, table headers, borders |
| on-surface | `#0D170F` | Headings, metrics, table data |
| on-surface-variant | `#5A605A` | Secondary text, metadata, form labels |
| muted | `#919790` | Placeholders, timestamps, subtle icons |
| outline | `#EAF0EB` | Default 1px borders |
| outline-strong | `#C2C8C0` | Stronger borders, input borders |
| success / container | `#24892B` / `#DDFCE0` | Success badges, trends (text on container `#003907`) |
| warning / container | `#B45309` / `#FEF3C7` | Warnings (text on container `#78350F`) |
| error / container | `#BA1A1A` / `#FFEDEA` | Errors, destructive (text on container `#690005`) |

Semantic colors (success, warning, error) are only for status badges, validation, and trend indicators. Never for decoration.

### 4.2 Typography (Inter everywhere)

| Style | Size / Line | Weight | Letter spacing |
|---|---|---|---|
| display-md | 28 / 36 | 600 | -0.4px |
| headline-lg | 24 / 32 | 600 | -0.3px |
| headline-md | 18 / 24 | 600 | -0.2px |
| title-md | 14 / 20 | 500 | 0 |
| body-md | 14 / 20 | 400 | 0 |
| body-sm | 13 / 18 | 400 | 0 |
| label-md | 12 / 16 | 500 | 0.1px |
| label-sm | 11 / 14 | 600 | 0.4px |

Use `tabular-nums` (`font-variant-numeric: tabular-nums`) for KPIs, student IDs, dates, percentages, and table number columns.

### 4.3 Layout and spacing

- **Desktop (1280px+):** fixed **245px** white left sidebar, **68px** top navbar, flexible main area on `#F3FBF4`.
- **Tablet (768 to 1023px):** sidebar becomes a compact rail or drawer. Grids go from 4 columns to 2.
- **Mobile (<768px):** sidebar becomes a hamburger slide-over drawer. Grids stack to 1 column. Tables scroll horizontally or become compact cards.
- **Grid rhythm:** 4px / 8px. Card padding 20 to 24px. Gaps between cards 16 to 20px.
- Spacing tokens: xs 4, sm 8, md 16, lg 24, xl 32. Page margin 24. Section gap 24.

### 4.4 Elevation

Hierarchy comes from tonal contrast and crisp borders, not shadows.
- Card: `bg-white`, `border border-[#EAF0EB]`, `shadow: 0 1px 2px rgba(13,23,15,0.03)`.
- Hover: tint surface to `#F3FBF4` or `#EAF0EB`, or deepen the border slightly. No big elevation jumps.

### 4.5 Shapes

- Cards, auth panels, form containers: **16px**
- Nested metric tiles, quick-action buttons, dropdown menus: **12px**
- Inputs, selects, standard buttons: **10px**
- Badges, avatars, notification dots: **full (9999px)**

### 4.6 Motion

- Hover and focus: **120ms ease-out** on color, border, opacity.
- Drawers, dropdowns, dialogs enter in **200ms** `cubic-bezier(0.2,0,0,1)`, exit in **150ms** `cubic-bezier(0.3,0,1,1)`.
- No looping animations. No layout shifting transitions.

### 4.7 Voice and content

- Tone: clear, calm, institutional. No buzzwords (Seamlessly, Elevate, Next-gen).
- Sentence case for descriptions, helper text, toasts. Title Case for nav items, page headings, table headers, primary buttons.
- Terms: **Student** (not Learner/Pupil), **Course** (not Class/Track), **Student ID** (e.g. `STU-2026-0142`), **Registration Date**.
- Buttons use verb + noun: `Add Student`, `Edit Student`, `Delete Student`, `Export CSV`, `Generate Report`, `Save Changes`, `View All Students`.
- Counts with commas (`1,284`), percentages `+12.4%`, dates `MMM DD, YYYY` (e.g. `Nov 24, 2026`).

### 4.8 shadcn theme mapping (put in `src/index.css`)

Light only. Remove the `.dark` block and any dark variants.

```css
@import "tailwindcss";
@import "shadcn/tailwind.css"; /* only if the shadcn init generated it */

:root {
  --radius: 0.625rem; /* 10px default */
  --background: #F3FBF4;
  --foreground: #0D170F;
  --card: #FFFFFF;
  --card-foreground: #0D170F;
  --popover: #FFFFFF;
  --popover-foreground: #0D170F;
  --primary: #3EA03F;
  --primary-foreground: #0D170F;
  --secondary: #EAF0EB;
  --secondary-foreground: #0D170F;
  --muted: #EAF0EB;
  --muted-foreground: #5A605A;
  --accent: #EAF0EB;
  --accent-foreground: #0D170F;
  --destructive: #BA1A1A;
  --border: #EAF0EB;
  --input: #C2C8C0;
  --ring: #3EA03F;
}

@theme inline {
  --font-sans: "Inter", ui-sans-serif, system-ui, sans-serif;
  --color-primary-hover: #24892B;
  --color-primary-container: #AFFBB0;
  --color-on-primary-container: #002203;
  --color-brand-secondary: #74B876;
  --color-success: #24892B;
  --color-success-container: #DDFCE0;
  --color-warning: #B45309;
  --color-warning-container: #FEF3C7;
  --color-error-container: #FFEDEA;
  --color-outline-strong: #C2C8C0;
  --color-muted-text: #919790;
}

body { font-family: var(--font-sans); background: var(--background); color: var(--foreground); }
```

If the shadcn init output differs (names or oklch values), keep the structure but map to these hex values.

### 4.9 Component reference files

The Stitch export references HTML sticker sheets: `components/badge.html`, `button.html`, `card.html`, `input-field.html`, `table.html`. Place them in `design/components/` in the repo. **Read each file before building the matching component** and match markup, spacing, and classes, then implement with shadcn primitives.

| Component | Variants |
|---|---|
| Badge | `badge-numeric`, `badge-dot` |
| Button | `button-primary`, `button-icon`, `button-with-icon` |
| Card | `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2` |
| Input Field | `input-field-text`, `input-field-icon` |
| Table | `table-standard`, `table-interactive`, `table-selectable` |

Also keep the Stitch screen exports (HTML and PNG) in `design/screens/` as the visual source of truth for each page.

---

## 5. Project Structure

### 5. Project Structure (Active Architecture)
- `client/`: Vite + React 19 + Tailwind CSS v4 + shadcn/ui (`base-nova`), React Router, Axios, React Hook Form + Zod.
  - `src/routes/`: `AdminRoute.jsx`, `StudentRoute.jsx`, `RoleRedirect.jsx`, `ProtectedRoute.jsx`
  - `src/pages/`: `Login`, `Dashboard`, `Students`, `AddStudent`, `EditStudent`, `StudentDetails`, `AdminClasses`, `AdminTimetable`, `AdminAttendance`, `StudentDashboard`, `StudentProfile`, `StudentClass`, `StudentTimetable`, `StudentAttendance`, `StudentIdCard`, `NotFound`
  - `src/services/`: `authService.js`, `studentService.js`, `classService.js`, `timetableService.js`, `attendanceService.js`
- `server/`: Express 5 + Mongoose 9 + Zod 4 + JWT + bcryptjs.
  - `models/`: `User.js`, `Student.js`, `Class.js`, `Timetable.js`, `Attendance.js`, `Counter.js`
  - `controllers/`: `authController.js`, `studentController.js`, `studentPortalController.js`, `classController.js`, `timetableController.js`, `attendanceController.js`
  - `routes/`: `authRoutes.js`, `studentRoutes.js`, `studentPortalRoutes.js`, `classRoutes.js`, `timetableRoutes.js`, `attendanceRoutes.js`

---

## 6. Data Models

### User
| Field | Type | Notes |
|---|---|---|
| name | String | required, trimmed |
| email | String | required for `admin`, unique sparse, lowercase |
| username | String | sparse unique (`<STUDENT_ID>@student.educloud` for students) |
| password | String | required for `admin`, hashed with bcrypt, `select: false` |
| role | String | enum `admin` / `student`, default `student` |
| student | ObjectId | ref `Student`, unique sparse |
| passwordSet | Boolean | default `false` until admin sets student password |
| tokenVersion | Number | incremented on password reset or `studentId` change |
| timestamps | | createdAt, updatedAt |

### Student
| Field | Type | Notes |
|---|---|---|
| studentId | String | unique uppercase, editable, format `STU-YYYY-NNNN` |
| name | String | required |
| email | String | required, unique |
| course | String | required |
| phone | String | required, validated |
| address | String | optional |
| status | String | enum `active` / `inactive`, default `active` |
| class | ObjectId | ref `Class`, default `null` |
| guardianName / guardianPhone | String | optional |
| dateOfBirth / gender / enrollmentDate | Date / String | optional |
| user | ObjectId | ref `User`, unique sparse |
| createdBy | ObjectId | ref `User` |
| timestamps | | createdAt, updatedAt |

### Class, Timetable & Attendance
- `Class`: `code` (unique uppercase), `name`, `course`, `section`, `semester`, `academicYear`, `teacher`, `room`, `capacity`, `status`.
- `Timetable`: `class` (ref `Class`), `dayOfWeek` (`Monday`..`Saturday`), `startTime`, `endTime`, `subject`, `teacher`, `room` with class/room overlap conflict checks.
- `Attendance`: `student` (ref `Student`), `class` (ref `Class`), `date` (`YYYY-MM-DD`), `status` (`present`, `absent`, `late`, `leave`), `markedBy`, `remarks`, unique index `(student, class, date)`.

---

## 7. Routes (Frontend)

| Path | Page | Access |
|---|---|---|
| `/login` | Login (Admin & Student tabs) | Public |
| `/` | RoleRedirect | Authenticated (`admin` -> `/admin/dashboard`, `student` -> `/student/dashboard`) |
| `/admin/dashboard` | Dashboard | Admin |
| `/admin/students` | Students list, search, pagination | Admin |
| `/admin/students/add` | Add Student + optional credentials | Admin |
| `/admin/students/:id` | Student Details + Reset Password + Print ID Card | Admin |
| `/admin/students/:id/edit` | Edit Student | Admin |
| `/admin/classes` | Classes & Roster Management | Admin |
| `/admin/timetable` | Weekly Class Timetable | Admin |
| `/admin/attendance` | Class Attendance Sheet & Summary | Admin |
| `/student/dashboard` | Student Dashboard | Student |
| `/student/profile` | Student Read-only Profile | Student |
| `/student/class` | Assigned Class Info | Student |
| `/student/timetable` | Student Weekly Timetable | Student |
| `/student/attendance` | Student Attendance History & Percentage | Student |
| `/student/id-card` | Printable Student ID Card | Student |
| `*` | NotFound | Public |

---

## 8. API Contract (Backend)

Base: `/api`. All responses are JSON. Errors: `{ "message": "..." }` with the right status code.

### Auth
| Method | Path | Body | Notes |
|---|---|---|---|
| POST | `/auth/login` | `{ role: 'admin', email, password }` or `{ role: 'student', studentId, password }` | Returns `{ token, user, student }` |
| GET | `/auth/me` | | Protected, returns `{ user, student }` |

### Admin Resources (`/students`, `/classes`, `/timetable`, `/attendance`)
- Protected by `auth` and `requireRole('admin')`.
- Includes `PUT /students/:id/credentials` to set/reset student password (returns plaintext once).

### Student Portal (`/student/*`)
- Protected by `auth` and `requireRole('student')`, strictly scoped by `req.user`:
  - `GET /student/me`
  - `GET /student/class`
  - `GET /student/timetable`
  - `GET /student/attendance`

### Status codes
200 ok, 201 created, 400 validation, 401 unauthenticated, 403 forbidden, 404 not found, 409 duplicate/conflict, 500 server error, 503 database unavailable.

---

## 9. Auth Flow

1. **No Public Signup:** Admin accounts exist via `seedAdmin.js` or database. Admin creates student records and sets/resets their login credentials.
2. **Login:** Server validates role-specific payload, compares bcrypt password (rejecting `passwordSet: false` students with 403), signs JWT `{ id, role, tokenVersion }`.
3. Client stores token, user, and student in `localStorage` and `AuthContext`, restoring on refresh and verifying via `GET /auth/me`.
4. Axios attaches `Authorization: Bearer <token>` and clears session on `401`.
5. `tokenVersion` in JWT is matched against DB on every authenticated request; changing `studentId` or resetting a student password invalidates prior sessions.

### Environment variables
`server/.env`
```
PORT=5000
MONGODB_URL=...
JWT_SECRET=...
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```
`client/.env`
```
VITE_API_URL=http://localhost:5000/api
```

---

## 10. UI Behavior Requirements

- **Dashboard:** 4 stat cards (Total Students, New This Week, Courses, Active Students), search bar, Recent Registrations table (5 rows), quick actions (Add Student, View All Students).
- **Students list:** debounced search (300ms), table, pagination (10 per page), row action menu (View, Edit, Delete). Delete requires a confirm dialog.
- **Forms (Add/Edit):** react-hook-form + zod. Inline field errors. Submit disabled with spinner while saving. Toast on success or failure. Edit form is prefilled.
- **Loading:** shadcn `Skeleton` for cards and tables, spinner inside buttons.
- **Empty states:** friendly message plus an Add Student button when there are no results.
- **Errors:** toast for API errors, inline text for validation.
- **Responsive:** follow section 4.3. Test at 390px, 768px, 1440px.
- **Accessibility:** labels on all inputs, visible focus ring (`#3EA03F`), keyboard operable menus and dialogs, sufficient contrast.

### Validation rules (zod, mirrored on server)
- name: 2 to 60 chars
- email: valid email
- password: min 8 chars (register), confirm password must match
- studentId: auto generated, read only
- course: required
- phone: digits, spaces, `+`, `-`, 10 to 15 chars
- address: max 200 chars

---

## 11. Build Phases

**Phase 1: Frontend (mock data)**
1. Tailwind v4, path alias `@`, shadcn init, install components, apply theme (4.8)
2. Router, `AuthContext`, route guards, `AppLayout` (sidebar 245px, navbar 68px, mobile drawer)
3. Login and Register
4. Dashboard
5. Students list (search, pagination)
6. Add, Edit, Details, Delete dialog
7. Loading, empty, error states, responsive pass

**Phase 2: Backend**
1. `server.js`, db connect, cors, json, error handler
2. Models, auth routes and controllers, middleware
3. Student routes and controllers, stats, search, pagination
4. Test with Postman or curl

**Phase 3: Integration**
Replace mock `services/` with real axios calls. No page changes should be needed.

**Phase 4: Bonus and polish**
Role-based UI (hide delete for `user`), seed admin script, README.

**Phase 5: Deploy and submit**
Atlas, Vercel client, Vercel server, CORS for the live client URL, GitHub repo, live links, screenshots, report PDF (match the format used in Tasks 01 and 02).

### shadcn setup commands
```bash
cd client
npm i tailwindcss @tailwindcss/vite
npm i react-router-dom axios react-hook-form zod @hookform/resolvers lucide-react
npx shadcn@latest init
npx shadcn@latest add button card input label table form dialog alert-dialog skeleton sonner badge dropdown-menu select avatar sheet separator pagination tooltip
```

### Definition of done
- All required features work end to end with real data
- Matches the Stitch screens and design tokens
- Works on mobile, tablet, desktop
- No console errors, no hardcoded secrets
- README with setup steps, env vars, screenshots, live links

---

## 12. Skills (Tech Stack Knowledge and Rules)

Apply these rules when working with each technology.

### React 19
- Function components and hooks only. No class components.
- Keep components small. Lift state only when needed. Derive values instead of duplicating state.
- Use `useEffect` for data fetching with cleanup (abort on unmount) and handle loading and error.
- Stable `key` props from ids, never array index for dynamic lists.
- Avoid prop drilling for auth: use `AuthContext`. Memoize context value.
- Controlled inputs via react-hook-form. Avoid unnecessary `useEffect`.

### Vite
- Env vars must start with `VITE_` and are read via `import.meta.env`.
- Configure the `@` alias in `vite.config.js` (and `jsconfig.json` for editor support).
- Dev server on 5173. Never put secrets in client env.

### Tailwind CSS v4
- Import with `@import "tailwindcss"`. Use the `@tailwindcss/vite` plugin. No `tailwind.config.js` required.
- Define tokens in `@theme inline` and CSS variables. Prefer token classes (`bg-background`, `text-foreground`) over raw hex.
- Mobile first: base styles, then `md:` and `lg:` overrides.
- Use `cn()` (clsx + tailwind-merge) to merge classes. Avoid arbitrary values when a token exists.

### shadcn/ui
- Add components with the CLI, then edit freely in `src/components/ui`. They are owned source code.
- Compose pages from primitives (Card, Table, Form, Dialog, Sheet, Skeleton, Sonner).
- Use `Sheet` for the mobile drawer, `AlertDialog` for delete confirms, `Form` with react-hook-form for all forms.
- Keep variants consistent with the design system (10px inputs and buttons, 16px cards).

### React Router
- Use `BrowserRouter` with `Routes` and `Route`. Nested layout route with `<Outlet />` for the app shell.
- Guards wrap routes (`ProtectedRoute`, `AdminRoute`). Use `Navigate` with `replace`.
- Use `useNavigate`, `useParams`, `useSearchParams` (keep search and page in the URL).

### Axios
- One shared instance in `lib/api.js` with `baseURL` from `VITE_API_URL`.
- Request interceptor adds the token. Response interceptor handles 401.
- Services return `response.data`. Convert errors to readable messages for toasts.

### react-hook-form + zod
- Define one zod schema per form, use `zodResolver`.
- Show `formState.errors` inline, disable submit with `isSubmitting`.
- Reuse the same form component for Add and Edit via `defaultValues`.

### JavaScript (ES2023)
- ES modules, `const` by default, async/await with try/catch, optional chaining, destructuring.
- Small pure helpers in `lib/`. Avoid mutation of state and props.
- Consistent naming: camelCase variables, PascalCase components, kebab or camel file names per folder convention above.

### Node.js
- ES modules (`"type": "module"` in `package.json`). Use `import`, include `.js` in relative imports.
- Load env with `dotenv` first. Fail fast if required env vars are missing.
- Handle unhandled errors, never crash silently. Use async handlers with a wrapper or try/catch plus `next(err)`.

### Express
- Order: `cors`, `express.json()`, routes, `notFound`, `errorHandler`.
- Controllers hold logic, routes only map URLs to controllers and middleware.
- Central error handler returns `{ message }` with proper status. Never leak stack traces in production.
- Register fixed routes (`/stats`) before parameter routes (`/:id`).
- Validate input before touching the database. Whitelist fields (no mass assignment of `role`).
- Restrict CORS to `CLIENT_URL`.

### MongoDB and Mongoose
- Connect once in `config/db.js`. Log success and exit on failure.
- Schemas with validation, `timestamps: true`, unique indexes, `trim` and `lowercase` where needed.
- Pagination: `skip((page-1)*limit).limit(limit)` plus `countDocuments` for totals. Always sort (`createdAt: -1`).
- Search: case insensitive `$regex` with escaped input, or a text index, across name, email, studentId, course.
- Handle duplicate key error (code 11000) as a 409 with a friendly message. Validate ObjectIds before queries.
- Use `.lean()` for read only list queries.

### JWT
- Sign `{ id, role }` with `JWT_SECRET`, expiry from env. Verify in `auth` middleware, load the user, reject if missing.
- Send via `Authorization: Bearer`. Never store secrets in the token. Never log tokens.

### bcryptjs
- Hash in a Mongoose `pre('save')` hook only when the password is modified. 10 salt rounds.
- Add a `comparePassword` method. Never return the password field in any response.

### Security basics
- Never trust the client for role or ownership. Check on the server.
- Sanitize and validate all inputs. Use `helmet` if approved. Generic error message for bad login (do not reveal which field was wrong).
- No secrets in git. `.gitignore` includes `.env` and `node_modules`.

### Git and GitHub
- Conventional commits (`feat:`, `fix:`, `chore:`, `docs:`). Small focused commits.
- Branch per feature if needed, merge to `main` when working.
- Keep `README.md` current with setup, env vars, screenshots, live links.

### Deployment
- **MongoDB Atlas:** create cluster, user, allow network access, copy connection string to `MONGODB_URL`.
- **Vercel (server):** root `server`, use `server/api/index.js` and `server/vercel.json`, set env vars `NODE_ENV`, `MONGODB_URL`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `CLIENT_URL`.
- **Vercel (client):** root `client`, set `VITE_API_URL` to the backend URL with `/api`, add an SPA rewrite so React Router paths work on refresh (`vercel.json` rewrite to `/index.html`).
- Set `CLIENT_URL` on the server to the Vercel client URL for CORS.

### Testing and debugging
- Test every endpoint with Postman or curl, including error cases (401, 403, 404, 409).
- Check the browser console and network tab. Test at 390px, 768px, 1440px.
- Verify role behavior with both an `admin` and a `user` account.

### Documentation and submission
- README: overview, features, stack, setup, env vars, scripts, screenshots, live links, credentials for a demo admin.
- Submission package mirrors Tasks 01 and 02: GitHub repo link, live URL, report PDF, desktop (1440x900) and mobile (390x844) screenshots.

---

## 13. Agent Working Instructions

- Before coding a page, open its Stitch screen in `design/screens/` and the matching component files in `design/components/`.
- Prefer editing existing files over creating duplicates. Do not leave dead code or the Vite demo.
- After each phase, run the app (`npm run dev` in `client` and `server`), fix errors, then summarize what changed and what is next.
- If a requirement is unclear, ask one short question instead of guessing.
- Do not add features outside this file unless asked.
