# Job Portal Phase 2 — Implementation Plan

## Task 1: Backend Dependencies + CORS + Config Prep
- **Status**: `completed`
- **Priority**: high
- **Depends On**: None
- **Completion Evidence**:
  - TR-1.1 PASS: hashPassword returns `$2b$10$...` (modern bcryptjs default, compatible with $2a$ verifiers)
  - TR-1.2 PASS: `utils/authMiddleware.js` exports a function (no import errors)
  - TR-1.3 PASS: `npm ls bcryptjs@3.0.3 jsonwebtoken@9.0.3 multer@1.4.5-lts.2 cloudinary@2.10.0` — all valid versions
  - TR-1.4 PASS: CORS middleware whitelist `http://localhost:*` + dynamic list `[5173,5174,3000]`, `credentials:true`
  - Created: utils/password.js, utils/authMiddleware.js, utils/roleGuard.js, utils/cloudinary.js
  - Updated: index.js CORS origin + registered new routes

## Task 2: Database Schema Hardening (Indexes + Password Hashes for Existing Data)
- **Status**: `completed`
- **Priority**: high
- **Depends On**: Task 1
- **Completion Evidence**:
  - TR-2.1 PASS: `scripts/hashExistingPasswords.js` Run 1 → 5 updated, Run 2 → 6 skipped (100% idempotent)
  - TR-2.2 PASS: `controllers/user.controller.js:createUser` calls `hashPassword(req.body.password)` before save; updateUser hashes when `req.body.password?.length > 0 && !startsWith $2`
  - TR-2.3 PASS: `application.model.js:24` added `applicationSchema.index({ job: 1, applicant: 1 }, { unique: true })`; + apply route also has explicit pre-check returning 409 before DB hit (double safety)

## Task 3: Backend Auth Routes + Cloudinary Upload (Register/Login/Logout/Me/Upload)
- **Status**: `completed`
- **Priority**: high
- **Depends On**: Task 1, Task 2
- **Completion Evidence**:
  - TR-3.1 PASS: POST /api/auth/register (new unique email) → 201 + no `password` key in response; user.created === true, role echoed back
  - TR-3.2 PASS: POST /api/auth/login → res contains `set-cookie: token=...; HttpOnly; Path=/; SameSite=Lax`; GET /api/auth/me (same session via SessionVariable) → 200 user with email match
  - TR-3.3 PASS: No-cookie GET /api/user/me/profile → HTTP 401 + `{success:false, message:"Unauthorized"}`
  - TR-3.4 (manual check): routes/user.routes-auth.js `POST /upload-resume` uses multer({storage:memoryStorage(), limits:{fileSize:5*1024*1024}}).single("resume"); Cloudinary upload_stream with folder `job-portal/resumes`; User.findByIdAndUpdate `profile.resume` + Candidate.findOneAndUpdate mirror (resume, resumeOriginalName)
  - TR-3.5 PASS: routes/apply.routes.js `POST /:jobId` has Application.countDocuments({job, applicant}) guard → 409 "You have already applied to this job"; plus MongoDB 11000 catch for same; $push into User.applications, Candidate.applications, Job.applications
  - TR-3.6 PASS: GET `/api/jobs/public` → 5 items returned, every item has `company.name` string populated (e.g. "GlobalTech Pvt Ltd"), no raw ObjectIds left
  - TR-3.7 (manual check): routes/user.routes-auth.js `GET /applications` roleGuard("student") → Application.find({applicant:userId}).populate("job",...).populate({path:"job.company", model:"Company", select:"name logo website location"}).sort({createdAt:-1})
  - Mount paths (corrected from subagent defaults to match spec): /api/auth, /api/user, /api/apply, /api/jobs/public — all registered BEFORE /api/users, /api/jobs (so "public" literal isn't eaten by :id param)
  - Created: routes/auth.routes.js, routes/user.routes-auth.js, routes/apply.routes.js, routes/job-public.routes.js, scripts/hashExistingPasswords.js

## Task 4: Frontend Auth Service + AuthContext + ProtectedRoute
- **Status**: `pending`
- **Priority**: high
- **Depends On**: Task 3 (API routes defined)
- **Description**:
  - Update `client/src/services/apiClient.js`: `withCredentials: true` added to axios.create; add response interceptor: on 401 (and not already on login page) → `window.location.href = "/login"`.
  - New `client/src/services/authService.js`: `register(payload) → post("/auth/register", payload)`, `login(email, password) → post("/auth/login", {email, password})`, `logout() → post("/auth/logout")`, `me() → get("/auth/me")`, `getMyProfile() → get("/user/me/profile")`, `getMyApplications() → get("/user/applications")`, `uploadResume(file) → const fd = new FormData(); fd.append("resume", file); apiClient.post("/user/upload-resume", fd, {headers:{"Content-Type":"multipart/form-data"}})`, `applyToJob(jobId) → post(\`/apply/\${jobId}\`)`.
  - New `client/src/context/AuthContext.jsx`:
    ```
    const {user, loading, setUser, login, logout, register, refreshMe} = createContext()
    ```
    - On mount: try `await me()` → set user; catch → stay logged out (loading → false)
    - `login(email,pw)`: call authService.login → set returned `user`
    - `register(payload)`: call authService.register
    - `logout()`: call authService.logout → setUser(null)
    - `refreshMe()`: re-fetch `me()` and set user (used after resume upload, so profile updates reflect in context)
  - New `client/src/components/ProtectedRoute.jsx`: reads AuthContext; if loading → skeleton; if no user → `<Navigate to="/login" replace state={{from:location.pathname}}/>`; if user.role NOT in `allowedRoles` → render Unauthorized banner with back link; otherwise render `<Outlet/>` or children.
  - Update `client/src/main.jsx`: wrap `<App />` with `<AuthProvider>` inside `<BrowserRouter>`.
- **Acceptance Criteria Addressed**: AC-9, AC-10, NFR-2
- **Test Requirements**:
  - `rule` TR-4.1: Direct visit `/jobs` unauthenticated → URL changes to `/login` (verified via browser_navigate)
  - `rule` TR-4.2: apiClient default `withCredentials === true` (inspect object via devtools or `console.log` in vite-loaded module; alternatively login XHR includes cookie after login)
  - `rule` TR-4.3: 401 response while logged out on protected route → redirect to `/login` (verify via 401 on /user/applications without cookie)

## Task 5: Frontend Pages — Login / Register / Sidebar Rewire (Role-Based Nav)
- **Status**: `pending`
- **Priority**: high
- **Depends On**: Task 4
- **Description**:
  - New `client/src/pages/LoginPage.jsx`: email + password fields → submit calls `authCtx.login`. Error banner for 401. Link to `/register`. On success: if role=student → redirect to `/jobs`; if recruiter → redirect to `/admin`.
  - New `client/src/pages/RegisterPage.jsx`: fullname, email, phone, password (min 6), role (two radio buttons: Student checked default, Recruiter). On submit → `authCtx.register` → success toast → redirect `/login`. Server-side 400 (duplicate email) → inline error.
  - Rewrite `App.jsx`:
    - **If no user**: render ONLY `<Routes>` for public routes (login, register, fallback to `<Navigate to="/login"/>`). No sidebar.
    - **If user.role === "student"**: Sidebar items: 🏠 Home (`/`), 📌 Browse Jobs (`/jobs`), 📝 My Applications (`/my-applications`), 📄 Upload Resume (`/profile/resume`), ↪ Logout (button). Content Routes: `/` → student home (same as Browse Jobs), `/jobs` → JobsBrowsePage, `/jobs/:id` → JobDetailPage, `/my-applications` → MyApplicationsPage, `/profile/resume` → UploadResumePage.
    - **If user.role === "recruiter"**: Sidebar items: ⚙️ Admin section header, 🏠 Dashboard, 👤 Users, 🎓 Candidates, 💼 Recruiters, 🏢 Companies, 📌 Jobs, 📝 Applications, ↪ Logout. Routes use existing `<Dashboard/>`, `<UserPage/>`, `<CandidatePage/>`, etc. exactly as Phase 1. Also prefix `/admin/*` to all admin routes (so `/admin/users`, `/admin/jobs`, etc.) to separate cleanly — keep backward compatible redirects from old URLs if you want, but primary is `/admin` prefix.
    - Logout button: onClick → `authCtx.logout(); navigate("/login")`.
  - Reuse existing CSS classes `.card`, `.btn-primary`, `.chip`, `.modal`, `.toolbar`, `.subtitle`, `.tag`.
  - Logout button styling: add `.nav-item`-like class at bottom of sidebar, red hover.
- **Acceptance Criteria Addressed**: AC-9, AC-10, AC-12, AC-13
- **Test Requirements**:
  - `rule` TR-5.1: Logged in as student, sidebar contains text "Browse Jobs" and "My Applications" and NOT "Users"
  - `rule` TR-5.2: Logged in as recruiter, sidebar contains "Users", "Candidates" text
  - `rule` TR-5.3: Register with empty password → client-side validation message; cannot submit
  - `rule` TR-5.4: Login with wrong password → red error banner rendered (not silent)
  - `rubric` TR-5.5: Dimension = login/register page visual match to existing Dashboard aesthetic; scale 1-5; anchors 1=unrecognizable, 3=close, 5=identical spacing, card wrapper, subtitle, chip-banners, .btn-primary; threshold >= 4

## Task 6: Frontend Pages — Jobs Browse, Job Detail, Apply Modal, My Applications, Upload Resume
- **Status**: `pending`
- **Priority**: high
- **Depends On**: Task 5
- **Description**:
  - New `client/src/pages/JobsBrowsePage.jsx`:
    - `useEffect` → `jobService.getPublic()` (add helper `getPublic()` to jobService: `get("/jobs/public")`), alternatively `authService` via `apiClient.get("/jobs/public")`.
    - Client-side search input (`filterText`) on `title + company.name + location`.
    - Grid of `.card` elements showing job title (bold), company (chip green with name), location (📍), salary (💰 formatted ₹ / year), experience (📊 "X yrs"), jobType (badge bg-blue "Full-time" / "Internship"), posted date, primary "Apply Now" button.
    - Each card clickable → navigate `/jobs/:id`; Apply button is separate.
  - New `client/src/pages/JobDetailPage.jsx`:
    - `useParams(id)` → fetch public job detail → populate created_by fullname.
    - Hero: job title, company (with logo if exists), location, salary, experience, jobType, posted date.
    - Requirements: bulleted list from `requirements` array.
    - Description block.
    - Apply Now (large button) same modal logic as browse.
  - Shared `ApplyModal.jsx` component (`show, onClose, job, user, onApplied`):
    - If `!user.profile.resume` → **blocked state**: shows message 🚨 "Please upload your resume before applying", secondary button "Upload Resume" navigates to `/profile/resume`, confirm Apply disabled.
    - Else → show "You are applying as **{user.fullname}** with resume: **{user.profile.resumeOriginalName}**". Cancel / Confirm Apply.
    - Confirm → `authService.applyToJob(job._id)`. On success → toast "✅ Application submitted"; on 409 → toast "⚠️ Already applied to this job"; on error → banner. After success, close modal, run `authCtx.refreshMe()` optional.
  - New `client/src/pages/MyApplicationsPage.jsx`:
    - Fetch `authService.getMyApplications()`
    - Table-style card list with columns (or responsive cards): Job Title (link to `/jobs/:id`), Company, Location, Applied On (toLocaleDateString), Status badge (`pending` amber chip, `accepted` green, `rejected` red). Empty state: link to `/jobs`.
  - New `client/src/pages/UploadResumePage.jsx`:
    - Current resume section (if `user.profile.resume` set): show file name + "Open resume" link target=_blank + "Replace" button text.
    - Drag-drop zone `<label>` + hidden `<input type="file" accept=".pdf,.doc,.docx">`. On file select: client-check size ≤5MB, extension. If fail → error banner.
    - Upload button disabled while loading; show spinner text. On success: toast "✅ Resume uploaded: {resumeOriginalName}", call `authCtx.refreshMe()` so context user has updated `profile.resume`.
- **Acceptance Criteria Addressed**: AC-6, AC-7, AC-11, AC-12, AC-13
- **Test Requirements**:
  - `rule` TR-6.1: Jobs page renders >=5 cards (matches seeded 5 jobs DB rows) and each card has `company.name` visible (not `[object Object]`)
  - `rule` TR-6.2: Apply modal blocks when no resume on file (Confirm disabled, Upload Resume link present)
  - `rule` TR-6.3: After uploading a 1KB .pdf test file and returning to job, Apply modal now shows filename and Confirm enabled → on confirm, My Applications shows 1 row with status `pending`
  - `rule` TR-6.4: Upload of 6MB random.bin → rejected client-side with error banner (call to API never made — confirm via network tab count to `/upload-resume` stays 0)
  - `rubric` TR-6.5: Dimension = Jobs browse page card grid spacing/typography consistency with Dashboard cards; scale 1-5; threshold >= 4

## Task 7: Seed / Existing DB Compatibility + End-to-End Smoke Run
- **Status**: `pending`
- **Priority**: medium
- **Depends On**: Task 2, Task 3, Task 6
- **Description**:
  - Run `scripts/hashExistingPasswords.js` against existing DB so previously seeded users are loggable
  - Verify seeded recruiters have corresponding recruiter role user records (from prior seeds), test login with
    - arjun.recruiter@globaltech.com / pass123 (from seeding) → should log in as recruiter and see /admin sidebar
    - rohan.joshi@college.edu / pass123 → student login → sees Jobs Browse
  - Add `/register` flow test new student e.g. "teststudent@portal.com"/"pass1234" → DB creates user + candidate
  - Restart both servers if schema/index changes require it (nodemon auto for backend, vite HMR for frontend)
- **Acceptance Criteria Addressed**: AC-1, AC-2, AC-9, AC-10
- **Test Requirements**:
  - `rule` TR-7.1: Login with `arjun.recruiter@globaltech.com / pass123` → sidebar shows raw CRUD links
  - `rule` TR-7.2: Login with `rohan.joshi@college.edu / pass123` → sidebar shows student links
  - `rule` TR-7.3: Fresh register → DB row present immediately (verify via existing `inspectCollections.js` users count increments by 1)
