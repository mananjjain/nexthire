import { Routes, Route, NavLink, Navigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { useAuth } from "./context/AuthContext.jsx";
import { useNavigate } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import { userService } from "./services/userService.js";
import { candidateService } from "./services/candidateService.js";
import { recruiterService } from "./services/recruiterService.js";
import { companyService } from "./services/companyService.js";
import { jobService } from "./services/jobService.js";
import { applicationService } from "./services/applicationService.js";

import UserPage from "./modules/users/UserPage.jsx";
import CandidatePage from "./modules/candidates/CandidatePage.jsx";
import RecruiterPage from "./modules/recruiters/RecruiterPage.jsx";
import CompanyPage from "./modules/companies/CompanyPage.jsx";
import JobPage from "./modules/jobs/JobPage.jsx";
import ApplicationPage from "./modules/applications/ApplicationPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import RegisterPage from "./pages/RegisterPage.jsx";
import VerifyEmail from "./pages/VerifyEmail.jsx";
import CheckEmail from "./pages/CheckEmail.jsx";
import JobsBrowsePage from "./pages/JobsBrowsePage.jsx";
import JobDetailPage from "./pages/JobDetailPage.jsx";
import MyApplicationsPage from "./pages/MyApplicationsPage.jsx";
import MyInterviewsPage from "./pages/MyInterviewsPage.jsx";
import UploadResumePage from "./pages/UploadResumePage.jsx";
import StudentProfilePage from "./pages/StudentProfilePage.jsx";
import HomePage from "./pages/HomePage.jsx";
import RecruiterDashboardPage from "./pages/RecruiterDashboardPage.jsx";
import RecruiterJobsPage from "./pages/RecruiterJobsPage.jsx";
import RecruiterApplicationsPage from "./pages/RecruiterApplicationsPage.jsx";
import RecruiterProfilePage from "./pages/RecruiterProfilePage.jsx";
import RecruiterInterviewsPage from "./pages/RecruiterInterviewsPage.jsx";
import BrandLogo from "./components/BrandLogo.jsx";

function Dashboard() {
  const navigate = useNavigate();
  const [counts, setCounts] = useState({
    users: 0, candidates: 0, recruiters: 0,
    companies: 0, jobs: 0, applications: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [u, c, r, co, j, a] = await Promise.all([
          userService.getAll(),
          candidateService.getAll(),
          recruiterService.getAll(),
          companyService.getAll(),
          jobService.getAll(),
          applicationService.getAll(),
        ]);
        if (cancelled) return;
        const len = (res) => {
          if (Array.isArray(res)) return res.length;
          if (res && typeof res === "object") {
            if (typeof res.count === "number") return res.count;
            if (Array.isArray(res.data)) return res.data.length;
          }
          return 0;
        };
        setCounts({
          users: len(u),
          candidates: len(c),
          recruiters: len(r),
          companies: len(co),
          jobs: len(j),
          applications: len(a),
        });
        setError("");
      } catch (err) {
        if (cancelled) return;
        console.warn("Could not fetch dashboard counts:", err?.message);
        setError(err?.message || "Failed to load dashboard counts.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24 }}>
        <h2 style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 24, fontWeight: 700 }}>
          <span style={{ fontSize: 32, lineHeight: 1 }}>📊</span> Admin Overview & System Control
        </h2>
        <span className="chip chip-green">● Database Connected</span>
      </div>

      <div className="dashboard">
        <div className="card" onClick={() => navigate("/admin/users")} title="Click to manage users">
          {loading ? <><div className="skeleton-count"></div><div className="skeleton-label"></div></>
                  : <>
                      <div className="card-top">
                        <span className="card-symbol symbol-blue">👤</span>
                        <div className="count">{counts.users}</div>
                      </div>
                      <div className="label">Registered Users →</div>
                    </>}
        </div>
        <div className="card" onClick={() => navigate("/admin/candidates")} title="Click to manage candidates">
          {loading ? <><div className="skeleton-count"></div><div className="skeleton-label"></div></>
                  : <>
                      <div className="card-top">
                        <span className="card-symbol symbol-indigo">🎓</span>
                        <div className="count accent">{counts.candidates}</div>
                      </div>
                      <div className="label">Candidates (Profiles) →</div>
                    </>}
        </div>
        <div className="card" onClick={() => navigate("/admin/recruiters")} title="Click to manage recruiters">
          {loading ? <><div className="skeleton-count"></div><div className="skeleton-label"></div></>
                  : <>
                      <div className="card-top">
                        <span className="card-symbol symbol-purple">💼</span>
                        <div className="count accent2">{counts.recruiters}</div>
                      </div>
                      <div className="label">Recruiters →</div>
                    </>}
        </div>
        <div className="card" onClick={() => navigate("/admin/companies")} title="Click to manage companies">
          {loading ? <><div className="skeleton-count"></div><div className="skeleton-label"></div></>
                  : <>
                      <div className="card-top">
                        <span className="card-symbol symbol-emerald">🏢</span>
                        <div className="count accent3">{counts.companies}</div>
                      </div>
                      <div className="label">Companies →</div>
                    </>}
        </div>
        <div className="card" onClick={() => navigate("/admin/jobs")} title="Click to manage jobs">
          {loading ? <><div className="skeleton-count"></div><div className="skeleton-label"></div></>
                  : <>
                      <div className="card-top">
                        <span className="card-symbol symbol-amber">📌</span>
                        <div className="count accent4">{counts.jobs}</div>
                      </div>
                      <div className="label">Open Jobs →</div>
                    </>}
        </div>
        <div className="card" onClick={() => navigate("/admin/applications")} title="Click to manage applications">
          {loading ? <><div className="skeleton-count"></div><div className="skeleton-label"></div></>
                  : <>
                      <div className="card-top">
                        <span className="card-symbol symbol-pink">📝</span>
                        <div className="count accent5">{counts.applications}</div>
                      </div>
                      <div className="label">Job Applications →</div>
                    </>}
        </div>
      </div>

      {error && (
        <div style={{
          background: "#fef2f2", border: "1px solid #fecaca", color: "#991b1b",
          padding: "10px 14px", borderRadius: 8, marginBottom: 16, fontSize: 13,
        }}>
          <strong>Dashboard load error:</strong> {error}{" "}
          <button onClick={() => window.location.reload()}
                  style={{ marginLeft: 10, padding: "4px 10px", fontSize: 12,
                           border: "1px solid #fca5a5", borderRadius: 6,
                           background: "#fff", color: "#991b1b", cursor: "pointer" }}>
            Retry
          </button>
        </div>
      )}

      <div className="toolbar" style={{ marginTop: 30 }}>
        <div>
          <h3 style={{ fontSize: 16, marginBottom: 4, display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ fontSize: 22 }}>🚀</span> Admin Shortcuts
          </h3>
          <p style={{ fontSize: 13, color: "#64748b" }}>Quick management access to database models</p>
        </div>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <button className="btn btn-secondary btn-small admin-shortcut-btn" onClick={() => navigate("/admin/users")}>
            <span className="btn-symbol">👤</span> Users
          </button>
          <button className="btn btn-secondary btn-small admin-shortcut-btn" onClick={() => navigate("/admin/candidates")}>
            <span className="btn-symbol">🎓</span> Candidates
          </button>
          <button className="btn btn-secondary btn-small admin-shortcut-btn" onClick={() => navigate("/admin/recruiters")}>
            <span className="btn-symbol">💼</span> Recruiters
          </button>
          <button className="btn btn-secondary btn-small admin-shortcut-btn" onClick={() => navigate("/admin/companies")}>
            <span className="btn-symbol">🏢</span> Companies
          </button>
          <button className="btn btn-secondary btn-small admin-shortcut-btn" onClick={() => navigate("/admin/jobs")}>
            <span className="btn-symbol">📌</span> Jobs
          </button>
          <button className="btn btn-secondary btn-small admin-shortcut-btn" onClick={() => navigate("/admin/applications")}>
            <span className="btn-symbol">📝</span> Applications
          </button>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const { user, loading, logout } = useAuth();
  const navigate = useNavigate();
  if (loading) return <div className="auth-loading"><div className="skeleton-count" /></div>;

  // Unauthenticated routes: Landing Home Page, Login, Register, Verify Email
  if (!user) {
    return (
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/check-email" element={<CheckEmail />} />
        <Route path="/verify-email" element={<VerifyEmail />} />
        <Route path="/jobs" element={<HomePage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    );
  }

  const recruiter = user.role === "recruiter";
  const isAdmin = user.role === "admin";
  const getNavItemClass = ({ isActive }) => "nav-item" + (isActive ? " active" : "");
  const initials = `${user?.firstName?.[0] || ""}${user?.lastName?.[0] || ""}`.toUpperCase() || "U";
  const profilePhoto = user?.profile?.profilePhoto;

  // Admin layout
  if (isAdmin) {
    const adminNav = [
      { to: "/admin", label: "Overview", icon: "📊", end: true },
      { to: "/admin/users", label: "Users", icon: "👤" },
      { to: "/admin/candidates", label: "Candidates", icon: "🎓" },
      { to: "/admin/recruiters", label: "Recruiters", icon: "💼" },
      { to: "/admin/companies", label: "Companies", icon: "🏢" },
      { to: "/admin/jobs", label: "Jobs", icon: "📌" },
      { to: "/admin/applications", label: "Applications", icon: "📝" },
    ];
    return (
      <div className="app">
        <aside className="sidebar">
          <div className="sidebar-header-row">
            <BrandLogo className="sidebar-logo" light style={{ margin: 0 }} />
            <span className="admin-badge">Admin</span>
          </div>
          <div className="user-profile-card">
            <div className="profile-avatar" style={{ background: "linear-gradient(135deg, #ef4444, #dc2626)" }}>
              {profilePhoto ? <img src={profilePhoto} alt="Profile" /> : <span>{initials}</span>}
            </div>
            <div className="profile-meta">
              <strong>{user?.firstName || "Admin"} {user?.lastName || "User"}</strong>
              <span>{user?.email || "System Admin"}</span>
            </div>
          </div>
          {adminNav.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              end={n.end}
              className={({ isActive }) => "nav-item" + (isActive ? " active" : "")}
            >
              <span className="icon">{n.icon}</span>
              <span>{n.label}</span>
            </NavLink>
          ))}
          <button className="nav-item nav-logout" onClick={async () => { await logout(); navigate("/login"); }}>
            <span className="icon">↪</span><span>Logout</span>
          </button>
        </aside>

        <main className="content">
          <Routes>
            <Route path="/admin" element={<Dashboard />} />
            <Route path="/admin/users" element={<UserPage />} />
            <Route path="/admin/candidates" element={<CandidatePage />} />
            <Route path="/admin/recruiters" element={<RecruiterPage />} />
            <Route path="/admin/companies" element={<CompanyPage />} />
            <Route path="/admin/jobs" element={<JobPage />} />
            <Route path="/admin/applications" element={<ApplicationPage />} />
            <Route path="*" element={<Navigate to="/admin" replace />} />
          </Routes>
        </main>
      </div>
    );
  }

  // Recruiter layout
  if (recruiter) {
    const nav = [
      { to: "/recruiter", label: "Dashboard", icon: "🏠", end: true },
      { to: "/recruiter/jobs", label: "Job Listing", icon: "📌", end: true },
      { to: "/recruiter/jobs/new", label: "Post Job", icon: "➕" },
      { to: "/recruiter/applications", label: "Applications", icon: "📝" },
      { to: "/recruiter/interviews", label: "Interviews", icon: "📅" },
      { to: "/recruiter/profile", label: "Company Profile", icon: "🏢" },
    ];
    return (
      <div className="app">
        <aside className="sidebar">
          <BrandLogo className="sidebar-logo" light />
          <NavLink to="/recruiter/profile" className="user-profile-card" aria-label="Open recruiter profile">
            <div className="profile-avatar">
              {profilePhoto ? <img src={profilePhoto} alt="Profile" /> : <span>{initials}</span>}
            </div>
            <div className="profile-meta">
              <strong>{user?.firstName || "User"} {user?.lastName || ""}</strong>
              <span>{user?.email || "Recruiter"}</span>
            </div>
          </NavLink>
          {nav.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              end={n.end}
              className={({ isActive }) => "nav-item" + (isActive ? " active" : "")}
            >
              <span className="icon">{n.icon}</span>
              <span>{n.label}</span>
            </NavLink>
          ))}
          <button className="nav-item nav-logout" onClick={async () => { await logout(); navigate("/login"); }}>
            <span className="icon">↪</span><span>Logout</span>
          </button>
        </aside>

        <main className="content">
          <Routes>
            <Route element={<ProtectedRoute allowedRoles={["recruiter"]} />}>
              <Route path="/recruiter" element={<RecruiterDashboardPage />} />
              <Route path="/recruiter/jobs" element={<RecruiterJobsPage />} />
              <Route path="/recruiter/jobs/new" element={<RecruiterJobsPage />} />
              <Route path="/recruiter/jobs/:id" element={<RecruiterJobsPage />} />
              <Route path="/recruiter/applications" element={<RecruiterApplicationsPage />} />
              <Route path="/recruiter/interviews" element={<RecruiterInterviewsPage />} />
              <Route path="/recruiter/profile" element={<RecruiterProfilePage />} />
              <Route path="*" element={<Navigate to="/recruiter" replace />} />
            </Route>
          </Routes>
        </main>
      </div>
    );
  }

  // Candidate User Routes
  const candidateNav = [
    { to: "/", label: "Home", icon: "🏠", end: true },
    { to: "/jobs", label: "Browse Jobs", icon: "📌", end: true },
    { to: "/my-applications", label: "My Applications", icon: "📝" },
    { to: "/interviews", label: "My Interviews", icon: "📅" },
    { to: "/profile/resume", label: "Upload Resume", icon: "📄" },
  ];

  return (
    <div className="app">
      <aside className="sidebar">
        <BrandLogo className="sidebar-logo" light />
        <NavLink to="/profile" className="user-profile-card" aria-label="Open profile">
          <div className="profile-avatar">
            {profilePhoto ? <img src={profilePhoto} alt="Profile" /> : <span>{initials}</span>}
          </div>
          <div className="profile-meta">
            <strong>{user?.firstName || "User"} {user?.lastName || ""}</strong>
            <span>{user?.role === "candidate" ? "Candidate" : user?.role || "Candidate"}</span>
          </div>
        </NavLink>
        {candidateNav.map((n) => (
          <NavLink
            key={n.to}
            to={n.to}
            end={n.end}
            className={({ isActive }) => "nav-item" + (isActive ? " active" : "")}
          >
            <span className="icon">{n.icon}</span>
            <span>{n.label}</span>
          </NavLink>
        ))}
        <button className="nav-item nav-logout" onClick={async () => { await logout(); navigate("/login"); }}>
          <span className="icon">↪</span><span>Logout</span>
        </button>
      </aside>

      <main className="content">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/jobs" element={<JobsBrowsePage />} />
          <Route path="/jobs/:id" element={<JobDetailPage />} />
          <Route path="/my-applications" element={<MyApplicationsPage />} />
          <Route path="/interviews" element={<MyInterviewsPage />} />
          <Route path="/profile" element={<StudentProfilePage />} />
          <Route path="/profile/resume" element={<UploadResumePage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}
