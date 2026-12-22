import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { authService } from "../services/authService.js";

export default function MyApplicationsPage() {
  const [applications, setApplications] = useState([]); const [error, setError] = useState(""); const [loading, setLoading] = useState(true);
  const loadApplications = async () => {
    setLoading(true); setError("");
    try {
      const response = await authService.getMyApplications();
      setApplications(Array.isArray(response) ? response : response.data || []);
    } catch (err) { setError(err.message || "Could not load applications."); }
    finally { setLoading(false); }
  };
  useEffect(() => { loadApplications(); }, []);
  return <div><div className="toolbar"><div><h2>My applications</h2><p className="subtitle">Track every application in one place.</p></div><button className="btn btn-secondary" onClick={loadApplications} disabled={loading}>{loading ? "Loading..." : "Refresh"}</button></div>{error && <div className="alert alert-error">{error}</div>}{loading ? <div className="card">Loading applications...</div> : applications.length ? <div className="application-list">{applications.map((application) => <div className="card application-row" key={application._id}><div className="application-main"><Link to={`/jobs/${application.job?._id}`}><strong>{application.job?.title || "Job unavailable"}</strong></Link><p className="small-text">{application.job?.company?.name || "Company unavailable"} · {application.job?.location || "Location unavailable"}</p></div><span className={`chip status-${application.status}`}>{application.status}</span><time>{new Date(application.createdAt).toLocaleDateString()}</time></div>)}</div> : <div className="card empty">No applications yet. <Link to="/jobs">Browse jobs</Link></div>}</div>;
}