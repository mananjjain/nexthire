import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import ApplyModal from "../components/ApplyModal.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { jobService } from "../services/jobService.js";

export default function JobDetailPage() {
  const { id } = useParams(); const { user } = useAuth(); const [job, setJob] = useState(null); const [error, setError] = useState(""); const [showApply, setShowApply] = useState(false);
  useEffect(() => { jobService.getPublicById(id).then((res) => setJob(res.data || res)).catch((err) => setError(err.message)); }, [id]);
  if (error) return <div className="alert alert-error">{error}</div>;
  if (!job) return <div className="card">Loading job...</div>;
  return <div><Link to="/jobs" className="back-link">← All jobs</Link><section className="job-hero"><span className="chip chip-green">{job.company?.name}</span><h2>{job.title}</h2><p className="subtitle">📍 {job.location} · 💰 ₹{Number(job.salary).toLocaleString("en-IN")} / year · 📊 {job.experienceLevel} yrs · {job.jobType}</p><button className="btn btn-primary" onClick={() => setShowApply(true)}>Apply Now</button></section><div className="detail-grid"><section className="card"><h3>About the role</h3><p className="description">{job.description}</p></section><section className="card"><h3>Requirements</h3><ul className="requirements">{(job.requirements || []).map((requirement) => <li key={requirement}>{requirement}</li>)}</ul></section></div><ApplyModal show={showApply} job={job} user={user} onClose={() => setShowApply(false)} /></div>;
}