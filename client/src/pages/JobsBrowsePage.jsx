import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import ApplyModal from "../components/ApplyModal.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { jobService } from "../services/jobService.js";

const money = (value) =>
  value
    ? `₹${Number(value).toLocaleString("en-IN")} / year`
    : "Salary not disclosed";

export default function JobsBrowsePage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [jobs, setJobs] = useState([]);
  const [filterText, setFilterText] = useState(searchParams.get("keyword") || "");
  const category = searchParams.get("category") || "";
  const [selectedJob, setSelectedJob] = useState(null);
  const [error, setError] = useState("");

  const isCandidate = user?.role === "candidate" || user?.role === "student";
  const candidateExp = user?.experience ?? 0;

  useEffect(() => {
    jobService
      .getPublic()
      .then((res) => setJobs(Array.isArray(res) ? res : res.data || []))
      .catch((err) => setError(err.message));
  }, []);

  // Automatic experience filtering: Candidates automatically only see jobs matching their experience
  const filtered = jobs.filter((job) => {
    const textMatch = `${job.title} ${job.company?.name || ""} ${job.location}`
      .toLowerCase()
      .includes(filterText.toLowerCase());

    const reqExp = Number(job.experienceLevel || 0);
    const expMatch = isCandidate ? reqExp <= candidateExp : true;
    const categoryMatch = category.toLowerCase() === "remote"
      ? (job.workMode || "").toLowerCase() === "remote"
      : !category || (job.category || "").toLowerCase() === category.toLowerCase();

    return textMatch && expMatch && categoryMatch;
  });

  return (
    <div>
      <div className="toolbar">
        <div>
          <h2>Browse jobs</h2>
          <p className="subtitle">Find your next opportunity.</p>
        </div>
        <span className="stats">{filtered.length} openings</span>
      </div>

      {/* ── Search Row ──────────────────────────────────────────────── */}
      <div className="search-row">
        <input
          aria-label="Search jobs"
          placeholder="Search title, company, or location"
          value={filterText}
          onChange={(e) => setFilterText(e.target.value)}
        />
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {/* ── Job Cards Grid ────────────────────────────────────────────── */}
      <div className="job-grid">
        {filtered.map((job) => (
          <article
            className="card job-card"
            key={job._id}
            onClick={() => navigate(`/jobs/${job._id}`)}
          >
            <div className="job-card-top">
              <span className="chip chip-green">
                {job.company?.name || "Company"}
              </span>
              <span className="chip">{job.category || job.jobType}</span>
            </div>

            <h3>{job.title}</h3>
            <p className="job-meta">📍 {job.location} · {job.workMode || "On-site"}</p>
            <p className="job-meta">💰 {money(job.salary)}</p>
            <p className="job-meta">📊 Required Experience: {job.experienceLevel} yrs</p>

            <div className="job-card-footer">
              <small>Posted {new Date(job.createdAt).toLocaleDateString()}</small>
              <button
                className="btn btn-primary btn-small"
                onClick={(e) => {
                  e.stopPropagation();
                  if (!user) {
                    navigate("/login");
                  } else {
                    setSelectedJob(job);
                  }
                }}
              >
                Apply Now
              </button>
            </div>
          </article>
        ))}
      </div>

      {!error && filtered.length === 0 && (
        <div className="empty">
          No matching jobs found.
        </div>
      )}

      <ApplyModal
        show={Boolean(selectedJob)}
        job={selectedJob}
        user={user}
        onClose={() => setSelectedJob(null)}
      />
    </div>
  );
}