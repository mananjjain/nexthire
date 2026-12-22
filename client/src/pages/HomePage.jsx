import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { jobService } from "../services/jobService.js";
import { companyService } from "../services/companyService.js";
import ApplyModal from "../components/ApplyModal.jsx";
import BrandLogo from "../components/BrandLogo.jsx";

const money = (value) =>
  value
    ? `₹${Number(value).toLocaleString("en-IN")} / year`
    : "Salary not disclosed";

export default function HomePage() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [keyword, setKeyword] = useState("");
  const [experience, setExperience] = useState("");
  const [location, setLocation] = useState("");

  const [jobs, setJobs] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [selectedJob, setSelectedJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showCookieBanner, setShowCookieBanner] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [jobsRes, companiesRes] = await Promise.all([
          jobService.getPublic().catch(() => []),
          companyService.getAll().catch(() => []),
        ]);
        if (cancelled) return;

        const jobsArr = Array.isArray(jobsRes)
          ? jobsRes
          : jobsRes?.data || [];
        const compArr = Array.isArray(companiesRes)
          ? companiesRes
          : companiesRes?.data || [];

        setJobs(jobsArr);
        setCompanies(compArr);
      } catch (err) {
        console.warn("Home page data error:", err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const isCandidate = user?.role === "candidate" || user?.role === "student";
  const candidateExp = user?.experience ?? 0;

  // 100% Automatic candidate experience validation under the hood
  const displayJobs = jobs.filter((job) => {
    const reqExp = Number(job.experienceLevel || 0);

    // Automatic experience filtering for logged in candidates
    if (isCandidate) {
      if (reqExp > candidateExp) return false;
    }

    // Optional manual filter selection if selected
    if (experience === "fresher" && reqExp > 1) return false;
    if (experience === "1-3" && (reqExp < 1 || reqExp > 3)) return false;
    if (experience === "3-5" && (reqExp < 3 || reqExp > 5)) return false;
    if (experience === "5+" && reqExp < 5) return false;

    return true;
  });

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (keyword) params.append("keyword", keyword);
    if (experience) params.append("experience", experience);
    if (location) params.append("location", location);
    navigate(`/jobs?${params.toString()}`);
  };

  const handleCategoryClick = (catName) => {
    navigate(`/jobs?category=${encodeURIComponent(catName)}`);
  };

  const handleApplyClick = (e, job) => {
    e.stopPropagation();
    if (!user) {
      navigate("/login");
    } else {
      setSelectedJob(job);
    }
  };

  const handleCookieAccept = () => {
    setShowCookieBanner(false);
  };

  // Helper to count active jobs for a company
  const getCompanyJobCount = (companyId, companyName) => {
    return jobs.filter((j) => {
      const cId = j.company?._id || j.company;
      const cName = j.company?.name;
      return cId === companyId || cName === companyName;
    }).length;
  };

  return (
    <div className="naukri-home-container">
      {/* ── Top Header / Navbar (only when unauthenticated) ──────────────── */}
      {!user && (
        <header className="naukri-navbar">
          <div className="naukri-nav-content">
            <div className="naukri-nav-left">
              <Link to="/" className="naukri-brand-wrap">
                <BrandLogo light className="naukri-header-logo" />
              </Link>
            </div>

            <div className="naukri-nav-right">
              <div className="naukri-auth-buttons">
                <Link to="/login" className="naukri-btn naukri-btn-outline">
                  Login
                </Link>
                <Link to="/register" className="naukri-btn naukri-btn-register">
                  Register
                </Link>
              </div>
            </div>
          </div>
        </header>
      )}

      {/* ── Hero Section ──────────────────────────────────────────────── */}
      <section className="naukri-hero-section">
        <div className="naukri-hero-content">
          <h1 className="naukri-hero-title">Find your dream job now</h1>
          <p className="naukri-hero-subtitle">
            {displayJobs.length} active jobs available for you to explore
          </p>

          {/* ── Floating Unified Search Bar ────────────────────────────── */}
          <form className="naukri-search-bar" onSubmit={handleSearch}>
            {/* Input 1: Keyword / Designation / Skill */}
            <div className="naukri-search-group flex-2">
              <svg
                className="search-icon"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <circle cx="11" cy="11" r="8"></circle>
                <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
              </svg>
              <input
                type="text"
                placeholder="Enter skills / designations / companies"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                className="naukri-search-input"
              />
            </div>

            <div className="search-divider"></div>

            {/* Select 2: Experience */}
            <div className="naukri-search-group flex-1">
              <select
                value={experience}
                onChange={(e) => setExperience(e.target.value)}
                className="naukri-search-select"
              >
                <option value="">Select experience ▾</option>
                <option value="fresher">Fresher (0 - 1 years)</option>
                <option value="1-3">1 - 3 years</option>
                <option value="3-5">3 - 5 years</option>
                <option value="5+">5+ years</option>
              </select>
            </div>

            <div className="search-divider"></div>

            {/* Input 3: Location */}
            <div className="naukri-search-group flex-1.5">
              <input
                type="text"
                placeholder="Enter location"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="naukri-search-input"
              />
            </div>

            {/* Action Button: Search */}
            <button type="submit" className="naukri-search-submit">
              Search
            </button>
          </form>
        </div>
      </section>

      {/* ── Category Pill Cards Row ────────────────────────────────────── */}
      <section className="naukri-categories-section">
        <div className="naukri-categories-grid">
          <button
            onClick={() => handleCategoryClick("Remote")}
            className="naukri-category-chip"
          >
            <span className="chip-icon">🏠</span>
            <span className="chip-text">Remote</span>
            <span className="chip-arrow">›</span>
          </button>

          <button
            onClick={() => handleCategoryClick("MNC")}
            className="naukri-category-chip"
          >
            <span className="chip-icon">🏢</span>
            <span className="chip-text">MNC</span>
            <span className="chip-arrow">›</span>
          </button>

          <button
            onClick={() => handleCategoryClick("Startup")}
            className="naukri-category-chip"
          >
            <span className="chip-icon">🚀</span>
            <span className="chip-text">Startup</span>
            <span className="chip-arrow">›</span>
          </button>

          <button
            onClick={() => handleCategoryClick("Marketing")}
            className="naukri-category-chip"
          >
            <span className="chip-icon">📈</span>
            <span className="chip-text">Marketing</span>
            <span className="chip-arrow">›</span>
          </button>

          <button
            onClick={() => handleCategoryClick("Software")}
            className="naukri-category-chip"
          >
            <span className="chip-icon">💻</span>
            <span className="chip-text">Software & IT</span>
            <span className="chip-arrow">›</span>
          </button>

          <button
            onClick={() => handleCategoryClick("Analytics")}
            className="naukri-category-chip"
          >
            <span className="chip-icon">📊</span>
            <span className="chip-text">Analytics</span>
            <span className="chip-arrow">›</span>
          </button>
        </div>
      </section>

      {/* ── Real Job Openings Grid (Automatic Candidate Experience Filter) ─ */}
      <section className="naukri-featured-jobs-section">
        <div className="naukri-section-header">
          <h2>Recommended job openings</h2>
          <p className="section-sub text-muted">
            Latest active opportunities for you
          </p>
        </div>

        <div className="job-grid home-job-grid">
          {displayJobs.map((job) => (
            <article
              className="card job-card"
              key={job._id}
              onClick={() => navigate(`/jobs/${job._id}`)}
            >
              <div className="job-card-top">
                <span className="chip chip-green">
                  {job.company?.name || "Company"}
                </span>
                <span className="chip">{job.jobType}</span>
              </div>

              <h3>{job.title}</h3>
              <p className="job-meta">📍 {job.location}</p>
              <p className="job-meta">💰 {money(job.salary)}</p>
              <p className="job-meta">
                📊 Required Experience: {job.experienceLevel} yrs
              </p>

              <div className="job-card-footer">
                <small>
                  Posted {new Date(job.createdAt).toLocaleDateString()}
                </small>
                <button
                  className="btn btn-primary btn-small"
                  onClick={(e) => handleApplyClick(e, job)}
                >
                  Apply Now
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* ── Top Companies Hiring Now Section ──────────────────────────── */}
      <section className="naukri-companies-section">
        <div className="naukri-section-header">
          <h2>Top companies hiring now</h2>
        </div>

        <div className="naukri-hiring-grid">
          {/* Card 1: MNCs */}
          <div className="naukri-tier-card">
            <div className="tier-card-header">
              <h3>MNCs</h3>
              <span className="tier-arrow">›</span>
            </div>
            <p className="tier-sub">
              {companies.length > 0 ? `${companies.length}+ actively hiring` : "2.3K+ actively hiring"}
            </p>
            <div className="tier-logos">
              {companies.length > 0 ? (
                companies.slice(0, 4).map((c) => (
                  <span key={c._id} className="logo-badge badge-blue">
                    {c.name.split(" ")[0]}
                  </span>
                ))
              ) : (
                <>
                  <span className="logo-badge badge-dark">EXL</span>
                  <span className="logo-badge badge-blue">ZONES</span>
                  <span className="logo-badge badge-green">IGL</span>
                  <span className="logo-badge badge-red">BS&B</span>
                </>
              )}
            </div>
          </div>

          {/* Card 2: Edtech */}
          <div className="naukri-tier-card">
            <div className="tier-card-header">
              <h3>Edtech</h3>
              <span className="tier-arrow">›</span>
            </div>
            <p className="tier-sub">171 are actively hiring</p>
            <div className="tier-logos">
              <span className="logo-badge badge-cyan">KRON</span>
              <span className="logo-badge badge-blue">IIDE</span>
              <span className="logo-badge badge-gray">A</span>
              <span className="logo-badge badge-purple">StudyIn</span>
            </div>
          </div>

          {/* Card 3: Healthcare */}
          <div className="naukri-tier-card">
            <div className="tier-card-header">
              <h3>Healthcare</h3>
              <span className="tier-arrow">›</span>
            </div>
            <p className="tier-sub">738 are actively hiring</p>
            <div className="tier-logos">
              <span className="logo-badge badge-blue">Hiranandani</span>
              <span className="logo-badge badge-teal">HCG</span>
              <span className="logo-badge badge-orange">KIDZEE</span>
              <span className="logo-badge badge-dark">Fortis</span>
            </div>
          </div>

          {/* Card 4: Unicorns */}
          <div className="naukri-tier-card">
            <div className="tier-card-header">
              <h3>Unicorns</h3>
              <span className="tier-arrow">›</span>
            </div>
            <p className="tier-sub">100 are actively hiring</p>
            <div className="tier-logos">
              <span className="logo-badge badge-cyan">UBACITY</span>
              <span className="logo-badge badge-red">moglix</span>
              <span className="logo-badge badge-yellow">bb</span>
              <span className="logo-badge badge-gray">HIVE</span>
            </div>
          </div>

          {/* Card 5: Internet */}
          <div className="naukri-tier-card">
            <div className="tier-card-header">
              <h3>Internet</h3>
              <span className="tier-arrow">›</span>
            </div>
            <p className="tier-sub">229 are actively hiring</p>
            <div className="tier-logos">
              <span className="logo-badge badge-blue">awign</span>
              <span className="logo-badge badge-green">ninjacart</span>
              <span className="logo-badge badge-dark">Uber</span>
              <span className="logo-badge badge-cyan">Paytm</span>
            </div>
          </div>
        </div>
      </section>

      {/* ── Featured Companies Actively Hiring ───────────────────────── */}
      <section className="naukri-featured-section">
        <div className="naukri-section-header">
          <h2>Featured companies actively hiring</h2>
        </div>

        <div className="naukri-featured-grid">
          {companies.length > 0
            ? companies.map((comp) => {
                const count = getCompanyJobCount(comp._id, comp.name);
                return (
                  <div key={comp._id} className="naukri-featured-card">
                    <div className="featured-card-top">
                      <div className="featured-logo-box">
                        {comp.logo ? (
                          <img
                            src={comp.logo}
                            alt={comp.name}
                            onError={(e) => {
                              e.target.onerror = null;
                              e.target.style.display = "none";
                            }}
                          />
                        ) : null}
                        <span className="featured-initial">
                          {comp.name.charAt(0)}
                        </span>
                      </div>
                      <div className="featured-info">
                        <h3 className="featured-name">{comp.name}</h3>
                        <div className="featured-rating">
                          <span className="star">★</span>
                          <span className="rating-val">4.2</span>
                          <span className="reviews">(1.2k+ reviews)</span>
                        </div>
                      </div>
                    </div>

                    <p className="featured-tag">
                      {comp.location ? `${comp.location}` : "India"}
                    </p>

                    <div className="featured-card-bottom">
                      <span className="jobs-count-tag">
                        {count > 0 ? `${count} jobs available` : "Actively hiring"}
                      </span>
                      <button
                        onClick={() =>
                          navigate(`/jobs?company=${encodeURIComponent(comp.name)}`)
                        }
                        className="btn-view-jobs"
                      >
                        View jobs
                      </button>
                    </div>
                  </div>
                );
              })
            : null}
        </div>
      </section>

      {/* ── Footer Banner ────────────────────────────────────────────── */}
      {showCookieBanner && (
        <footer className="naukri-footer">
          <div className="naukri-cookie-banner">
            <span>
              ₹ We use cookies to improve your experience. By continuing to browse the site, you agree to our Privacy Policy & Cookie Policy.
            </span>
            <button className="naukri-gotit-btn" onClick={handleCookieAccept}>Got it</button>
          </div>
        </footer>
      )}

      {/* ── Apply Modal ──────────────────────────────────────────────── */}
      <ApplyModal
        show={Boolean(selectedJob)}
        job={selectedJob}
        user={user}
        onClose={() => setSelectedJob(null)}
      />
    </div>
  );
}
