# Job Portal Phase 2 - User Portal + Auth — Product Requirements Document

## Overview
- **Summary**: Build a user-facing authentication layer (register/login/logout with JWT + bcrypt), an authenticated user portal UI, and features for a logged-in student user to browse Jobs, upload a resume, submit Applications, and view a personal Applications list with statuses. The existing admin CRUD panel (Phase 1) will be preserved but only reachable when the logged-in user is a recruiter.
- **Purpose**: Phase 1 was an internal admin-only CRUD demo. Phase 2 adds the actual end-user experience: authentication gate, student job seeker flows (browse, resume, apply, track apps), and recruiter-admin gating of the raw CRUD pages.
- **Target Users**:
  - **Student (role=student)**: Can register, log in, browse published jobs, upload/swap a resume file (stored in Cloudinary), apply to jobs, and see their own submitted applications with `pending / accepted / rejected` status.
  - **Recruiter (role=recruiter)**: Can log in using an existing recruiter user, reach the Phase 1 raw CRUD pages (Users, Candidates, Recruiters, Companies, Jobs, Applications) to manage system data.

## Goals
- [G1] Secure authentication: register, login, logout, password hashing, JWT cookie sessions.
- [G2] Role-based access: students vs recruiters see different nav + allowed routes.
- [G3] Student job browse & job-detail view pulling live `jobs` collection data with populated `company`.
- [G4] Resume upload flow for students: file picker → Cloudinary → stored in `User.profile.resume` + `User.profile.resumeOriginalName` (also mirrored to Candidate for consistency).
- [G5] Apply-to-job flow: uses uploaded resume, creates `Application` record with `job`, `applicant (User._id)`, status `pending`; links it into both `User.applications` and `Job.applications`.
- [G6] My Applications page for the logged-in student: lists only their apps with job title, company name, applied date, status badge.
- [G7] Recruiter landing page after login: shows the original Phase 1 Dashboard + sidebar (admin CRUD pages).

## Non-Goals
- No email verification, password reset, or OAuth.
- No recruiter-specific flows (e.g. job posting wizard, candidate management). Recruiters keep using Phase 1 raw CRUD only.
- No payment, subscriptions, or chat.
- No SSR, no Next.js migration. Keep Vite SPA.
- No multi-file upload beyond a single resume PDF/doc.

## Background & Context
- Existing codebase (Phase 1): Express + Mongoose + MongoDB, Vite + React, 6 models (`User`, `Candidate`, `Recruiter`, `Company`, `Job`, `Application`) all with full CRUD in controllers at `controllers/*` and routes at `routes/*`. Frontend has one big `App.jsx` with sidebar + 6 CRUD pages under `client/src/modules/*/`.
- `User` model already has `password` (currently stored as plain text ⚠️ — must fix), `role: student|recruiter`, `profile.{resume, resumeOriginalName, skills, bio}` fields that Phase 2 will actually use.
- `.env` already has Cloudinary credentials (`CLOUD_NAME`, `API_KEY`, `API_SECRET`) and a `SECRET_KEY`. We will use them.
- `package.json` must have `bcryptjs`, `jsonwebtoken`, `cloudinary`, and `multer` deps installed. Checked in previous exploration: project uses ES modules.
- Vite dev server currently proxies `/api` → `http://localhost:5001` via `vite.config.js` (`server.proxy`).
- Express CORS is currently hardcoded to `origin: "http://localhost:5173"` and `credentials: true`. Vite may run on 5173 or 5174 (5173 was in use last run), so we need CORS to be dynamic.

## Functional Requirements
- **FR-1 (Register)**: `POST /api/auth/register` accepts `{fullname, email, phoneNumber, password, role: student|recruiter}`. Validates uniqueness of email, hashes password with bcrypt (min 10 rounds), creates a `User` document; if role=student also creates a linked `Candidate` (firstName=first word of fullname, lastName=rest, email=user.email, phone=user.phoneNumber, userId=user._id, skills=[]); returns `{success:true, user:{_id,fullname,email,role}}`. Must NOT return the password hash.
- **FR-2 (Login)**: `POST /api/auth/login` accepts `{email, password}`. Finds user by email, compares bcrypt hash; on success signs a JWT (expiry 7d, payload `{userId, role, fullname}`) and sends it as an `httpOnly, sameSite=Lax, secure=false (dev only)` cookie named `token`. Returns `{success:true, user:{...}}`. On wrong password or missing user returns 401.
- **FR-3 (Logout)**: `POST /api/auth/logout` clears the `token` cookie and returns `{success:true}`.
- **FR-4 (Me / Current User)**: `GET /api/auth/me` — auth-middleware-protected route that returns `{success:true, user}` (User document, no password hash) if a valid token is present; 401 otherwise.
- **FR-5 (Auth Middleware)**: A reusable Express middleware `isAuthenticated` that reads `token` from cookies, verifies JWT against `SECRET_KEY`, attaches `req.user = {userId, role, fullname}` to the request. Used for FR-4, FR-6, FR-7, FR-8, FR-9.
- **FR-6 (Resume Upload)**: `POST /api/user/upload-resume` — protected, accepts a `multipart/form-data` field `resume` (pdf/doc/docx, max 5MB; handled by `multer` memory storage, no disk). Uploads the file to Cloudinary using existing Cloudinary credentials (folder `job-portal/resumes`, resource_type `auto`). Writes the secure URL into `User.profile.resume` and original file name into `User.profile.resumeOriginalName`. If a Candidate exists for this user, mirrors both fields onto `Candidate.{resume, resumeOriginalName}`. Returns `{success:true, resumeUrl, resumeOriginalName}`.
- **FR-7 (Get My Profile)**: `GET /api/user/me/profile` — protected. Returns full User doc + populated Candidate for student users, so UI can render skills + resume info in one call.
- **FR-8 (Apply to Job)**: `POST /api/apply/:jobId` — protected (student-only role check). Validates the job exists; prevents duplicate application (same applicant + same job). Creates Application with `{job: jobId, applicant: userId, status: "pending"}`. Pushes its `_id` into `User.applications` (the logged-in user), into `Candidate.applications` (if Candidate linked), and into `Job.applications`. Returns `{success:true, application:{...}}`.
- **FR-9 (My Applications)**: `GET /api/user/applications` — protected (student-only). Returns all Applications for the logged-in user, `.populate("job", "title description location salary experienceLevel jobType createdAt")` and nested `.populate({path:"job.company", model:"Company", select:"name logo website location"})`. Array sorted `createdAt` desc.
- **FR-10 (Public Jobs List)**: `GET /api/jobs/public` — unprotected or authenticated-open. Returns all Jobs, `.populate("company", "name logo website location")`. Sorted by `createdAt` desc. Keeps existing `GET /api/jobs` for recruiter/admin CRUD.
- **FR-11 (Public Job Detail)**: `GET /api/jobs/public/:id` — returns single job with populated company + populated `created_by` (only fullname, no password).
- **FR-12 (Frontend Login Page)**: `/login` route — form with email + password, error banner for 401, redirects to `/jobs` for students or `/admin` for recruiters. Sign-up link.
- **FR-13 (Frontend Register Page)**: `/register` — form fullname, email, phone, password, role (radio: Student / Recruiter). Password min 6 chars client-side. Redirects to `/login` on success with toast "Account created, please log in".
- **FR-14 (App-level Auth Guard)**: React Context (`AuthContext`) wrapping app, exposes `{user, loading, login, logout, register, refreshMe}`. On mount calls `/api/auth/me` to hydrate session from cookie. Persists in-memory (no localStorage — token is httpOnly cookie).
- **FR-15 (Protected Route Component)**: `<ProtectedRoute allowedRoles={["student"]}><JobsPage /></ProtectedRoute>` redirects unauthenticated users to `/login`; authenticated but wrong role get a "not authorized" screen.
- **FR-16 (Student Nav)**: When `AuthContext.user.role === "student"`, sidebar shows: 🏠 Home, 📌 Browse Jobs, 📝 My Applications, 📄 Upload Resume, 👤 My Profile, ↪ Logout. Hides the 6 raw CRUD pages entirely.
- **FR-17 (Recruiter Nav)**: When `role === "recruiter"`, sidebar shows original Phase 1 nav (Dashboard, Users, Candidates, Recruiters, Companies, Jobs, Applications) prefixed with `⚙️ Admin` label plus ↪ Logout button.
- **FR-18 (Jobs Browse Page `/jobs`)**: Student-only. Card grid of jobs using `/api/jobs/public`. Each card: title, company name + logo, location, salary, experienceLevel, jobType badge. Search box (client-side filter by title + company + location) + Apply button per card. Apply → opens a confirm modal: shows resume name (if any); if no resume uploaded, shows call-to-action "Please upload your resume first" with link. Confirmation calls `/api/apply/:jobId`.
- **FR-19 (Job Detail `/jobs/:id`)**: Shows full job description, requirements bullets, company profile info, big Apply button at bottom (same behavior as card).
- **FR-20 (My Applications `/applications`)**: Student-only. Table of user's apps: Job Title, Company, Location, Applied On, Status badge (pending=amber, accepted=green, rejected=red), link to Job Detail. Empty state: "You have not applied to any jobs yet — browse open roles."
- **FR-21 (Upload Resume `/profile/resume`)**: Drag-drop or click-to-browse file input. Accepts `.pdf,.doc,.docx`, max 5MB. Preview of current resume (link + name) if already set. Upload button calls `/api/user/upload-resume` via `FormData` (multipart), shows loading spinner, success toast "Resume uploaded ✅" with new filename. Replaces previous resume on re-upload (Cloudinary old asset clean-up optional / not required).
- **FR-22 (Logout)**: Clicking Logout in sidebar → calls `POST /api/auth/logout`, clears Context, redirects to `/login`.

## Non-Functional Requirements
- **NFR-1 (Security)**: Passwords never stored in plaintext (bcrypt only). JWT in httpOnly cookie. No token in localStorage.
- **NFR-2 (Error Handling)**: All protected APIs return 401 with JSON `{success:false, message}`. Axios interceptor on 401 should auto-redirect to `/login` for non-login pages.
- **NFR-3 (CORS + Credentials)**: `cors({origin, credentials})` must accept both :5173 and :5174 (dynamic via list/regexp); Axios `apiClient` sets `withCredentials: true` globally.
- **NFR-4 (Accessibility)**: All forms have `<label>` + inputs linked, error messages announced via visible banner, submit buttons disabled during loading.
- **NFR-5 (Upload Size)**: Resume max 5MB enforced by multer `limits.fileSize` AND client-side pre-check.
- **NFR-6 (Idempotency)**: Double-click Apply button cannot create 2 Applications (front-end disable + backend unique compound index on `{job, applicant}` in Application schema).
- **NFR-7 (Performance)**: Jobs list with 100 entries renders < 500ms client; paginate at 50 if needed (initial skip pagination).

## Constraints
- **Technical**: Must keep existing stack (Express, Mongoose, MongoDB, Vite, React). JWT only for auth. Cloudinary only for file uploads. No external auth providers.
- **Business**: Students register themselves; recruiters can also self-register (no approval required for Phase 2; Phase 3 may add approval).
- **Dependencies**: Install and use `bcryptjs`, `jsonwebtoken`, `multer`, `cloudinary` (v2). Use existing `axios` on front-end.

## Assumptions
- (A1) User.email is unique and acts as username.
- (A2) Logged-in recruiter automatically gets access to Phase 1 raw CRUD (no additional permission layer).
- (A3) Cloudinary credentials in `.env` are valid and have upload capability.
- (A4) Resume upload does not require virus scanning or content moderation (Phase 3).
- (A5) Duplicate apply is blocked only at the same-job + same-applicant level; same user applying to different jobs of same company is OK.

## Acceptance Criteria

### AC-1: Secure Register + Password Hash
- **Type**: `rule`
- **Given**: MongoDB empty or has users with unique emails
- **When**: POST /api/auth/register with `{fullname:"Test Student", email:"test@stu.com", phoneNumber:9000000000, password:"pass123", role:"student"}`
- **Then**: Response is 201 `{success:true, user:{_id, fullname:"Test Student", role:"student"}}`; the stored `User.password` field starts with `$2a$` (bcrypt indicator) and is NOT present in the response body.
- **Pass Condition**: Direct MongoDB query `db.users.findOne({email:"test@stu.com"},{password:1})` returns password starting with `$2a$`; response body has no `password` key.
- **Evidence**: Backend route test via PowerShell `Invoke-RestMethod` + DB inspect script.

### AC-2: Login Returns JWT Cookie + Me Route Works
- **Type**: `rule`
- **Given**: User exists in DB (`test@stu.com` / `pass123`)
- **When**: `POST /api/auth/login` with those credentials (with credentials flag)
- **Then**: Response `Set-Cookie` header contains `token=...; HttpOnly; Path=/; SameSite=Lax`; body `{success:true, user:{role:"student"}}`. Subsequent `GET /api/auth/me` (sending cookie) returns 200 with that user.
- **Pass Condition**: Login response includes HttpOnly cookie; /me returns same user as login.
- **Evidence**: `Invoke-RestMethod -SessionVariable sess` (login → reuse session for /me).

### AC-3: Register Student Creates Linked Candidate
- **Type**: `rule`
- **Given**: No Candidate exists for `test@stu.com`
- **When**: Register as role=student (per AC-1)
- **Then**: `candidates` collection has one doc with `email:"test@stu.com"`, `firstName:"Test"`, `lastName:"Student"`, and `userId` matching the new User `_id`.
- **Pass Condition**: DB query `db.candidates.findOne({email:"test@stu.com"})` returns doc with matching userId.
- **Evidence**: `node scripts/inspectCollections.js` filtered output.

### AC-4: Resume Upload Writes to User + Candidate (Cloudinary)
- **Type**: `rule`
- **Given**: Logged-in student user with cookie session; a small PDF on disk
- **When**: `POST /api/user/upload-resume` with `multipart/form-data` field `resume` = file `sample.pdf`
- **Then**: Cloudinary returns a URL starting `https://res.cloudinary.com/...`; `User.profile.resume` is set to that URL, `User.profile.resumeOriginalName` = `"sample.pdf"`; Candidate same user has matching `resume` and `resumeOriginalName`.
- **Pass Condition**: User.profile.resume URL is cloudinary secure URL; Candidate fields mirror it.
- **Evidence**: PowerShell `Invoke-RestMethod` upload + `inspectCollections.js`.

### AC-5: Apply-to-Job Creates Links in 3 Collections (Uniqueness Enforced)
- **Type**: `rule`
- **Given**: Logged-in student; existing Job in DB (say "SDE Intern at GlobalTech"); no Application yet for this user+job
- **When**: `POST /api/apply/:jobId`
- **Then**: Creates 1 Application with `{job, applicant, status:"pending"}`. `User.applications` array contains new app id. `Job.applications` array contains new app id. `Candidate.applications` array contains new app id. Second identical POST returns 409 Conflict `{success:false, message:"Already applied"}` and does NOT create duplicate.
- **Pass Condition**: Application doc exists; 3 arrays updated; 2nd call returns 409; count of apps remains 1.
- **Evidence**: POST twice + inspect documents.

### AC-6: My Applications Returns Only Logged-In User's Apps (Populated)
- **Type**: `rule`
- **Given**: Logged-in student has 2 applications; another student has 3
- **When**: `GET /api/user/applications` (as student A)
- **Then**: Returns length-2 array; each element has `job.title`, `job.company.name`, `status`, `createdAt`. None of student B's apps appear.
- **Pass Condition**: Array length matches student A only; nested fields populated correctly.
- **Evidence**: Browser browser_network_requests XHR response inspection + tabular render.

### AC-7: Public Jobs Endpoint Returns Populated Company
- **Type**: `rule`
- **Given**: 5 seeded jobs
- **When**: `GET /api/jobs/public`
- **Then**: Returns 5 items; each has `company.name` string (not ObjectId); no `company` key is an unpopulated ObjectId.
- **Pass Condition**: Every item has typeof `item.company === "object" && item.company.name`.
- **Evidence**: PowerShell invoke + JSON assert.

### AC-8: 401 on Protected Routes Without Cookie
- **Type**: `rule`
- **Given**: No `token` cookie set
- **When**: Hitting each of `/api/auth/me`, `/api/user/upload-resume`, `/api/user/applications`, `/api/user/me/profile`, `/api/apply/:jobId`
- **Then**: All return HTTP 401, JSON body `{success:false, message}`.
- **Pass Condition**: All 5 endpoints respond with 401 status + success:false JSON.
- **Evidence**: 5 PowerShell calls (no session) with status code check.

### AC-9: React Auth Context + Guards
- **Type**: `rule`
- **Given**: App first mount, no cookie
- **When**: Visiting `/jobs` directly via address bar
- **Then**: Redirected to `/login` (URL changes, no jobs grid shown). After login with student creds → redirected to `/jobs` and Jobs Browse page renders. After logout → back to `/login`.
- **Pass Condition**: URL flow matches above; no protected content visible before login.
- **Evidence**: Browser navigation tabs + snapshot checks.

### AC-10: Role-Based Nav & Route Gating
- **Type**: `rule`
- **Given**: Student user vs recruiter user credentials
- **When**: Login as recruiter → check sidebar; then login as student → check sidebar
- **Then**: Recruiter sidebar shows Phase 1 admin CRUD links; student sidebar shows Jobs, My Applications, Upload Resume. Student visiting `/users` (admin URL) → blocked/redirected; recruiter can access it.
- **Pass Condition**: Sidebar items differ per role; `/users` blocked for student.
- **Evidence**: Snapshot diffs from browser (2 login sessions or user switch).

### AC-11: Apply-without-Resume Blocks + Apply-with-Resume Succeeds UI
- **Type**: `rule`
- **Given**: Logged-in student without resume on profile; job card visible
- **When**: Click Apply → no resume
- **Then**: Modal prompts "Please upload your resume first" with link to resume page, Apply confirm button disabled. After uploading a resume (on profile page), returning and clicking Apply → modal shows resume filename + enabled Confirm Apply; clicking creates application (toast success).
- **Pass Condition**: Two flows observed (block + succeed) in browser snapshot + network tab.
- **Evidence**: browser_snapshot + browser_network_requests.

### AC-12: Design Quality (Portal UI Cohesion)
- **Type**: `rubric`
- **Dimension**: Visual consistency of new portal pages (Login, Register, Jobs Browse, My Applications, Upload Resume) compared to existing Phase 1 aesthetic (chip, card, modal, sidebar, badge styles)
- **Scale**: 1-5
- **Anchors**: 1 = completely different style, inconsistent spacing, no reuse of existing classes; 3 = reuses some classes but mis-matched spacing/colors; 5 = fully inherits/reuses existing `.card`, `.btn`, `.modal`, `.chip`, `.tag`, `.skeleton`, responsive grid, consistent padding, typography identical to Dashboard count cards + CompanyPage modal
- **Pass Threshold**: >= 4
- **Evidence**: Full-page browser_snapshot of Jobs Browse vs Dashboard side-by-side visual comparison + CSS class usage audit (classNames in JobsPage / MyApplications / LoginPage match Phase 1 class names).

### AC-13: UX Flow Cohesion (Register → Login → Upload → Apply → My Apps)
- **Type**: `rubric`
- **Dimension**: End-to-end logged-in student journey from /register to seeing their application in "My Applications"
- **Scale**: 1-5
- **Anchors**: 1 = 404s / broken redirects / missing buttons / cannot complete; 3 = works but requires manual URL typing, missing breadcrumbs, or 2+ minor hiccups; 5 = every click guided, toast feedback on success, proper redirects after each step, back button works, login/register links to each other, upload page reachable from Apply modal
- **Pass Threshold**: >= 4
- **Evidence**: Recorded browser click sequence in order: register → login → (redirect jobs) → click job → try apply (blocked) → upload resume → back to job → apply → my applications → view new row. Snapshot after each step.

## Open Questions (Resolved)
- [x] **Q1 (Role=recruiter self-register)**: ✅ **Students + Recruiters self-serve both**. `/register` exposes both radio options; anyone can register as recruiter and access Phase 1 admin CRUD. (OK for dev/Phase 2.)
- [x] **Q2 (Resume file types)**: ✅ **PDF + DOC + DOCX only**. No `.txt/.rtf` allowed.
- [x] **Q3 (Cloudinary cleanup on replace)**: ✅ **Do NOT clean up** previous Cloudinary file on re-upload. (Phase 3 can add this.)
