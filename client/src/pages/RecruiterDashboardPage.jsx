import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { recruiterService } from "../services/recruiterService.js";

export default function RecruiterDashboardPage() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => { recruiterService.dashboard().then((response) => setData(response.data)).catch((err) => setError(err.message)); }, []);
  if (error) return <div className="alert alert-error">{error}</div>;
  if (!data) return <div className="auth-loading"><div className="skeleton-count" /></div>;
  const cards = [["Total jobs", data.stats.totalJobs], ["Active jobs", data.stats.activeJobs], ["Applications", data.stats.totalApplications], ["New applications", data.stats.newApplications], ["Shortlisted", data.stats.shortlisted], ["Interviews", data.stats.interviews]];
  return <div><div className="page-heading"><div><h2>Recruiter dashboard</h2><p className="subtitle">A focused view of your hiring activity.</p></div><Link className="btn btn-primary" to="/recruiter/jobs/new">Post a job</Link></div><div className="dashboard">{cards.map(([label, value]) => <div className="card" key={label}><div className="count">{value}</div><div className="label">{label}</div></div>)}</div><div className="split-grid"><section className="card"><div className="section-heading"><h3>Recent applications</h3><Link to="/recruiter/applications">View all</Link></div>{data.recentApplications.length ? data.recentApplications.map((application) => <div className="list-row" key={application._id}><div><strong>{application.applicant?.firstName} {application.applicant?.lastName}</strong><p className="small-text">{application.job?.title}</p></div><span className="chip">{application.status}</span></div>) : <p className="empty">No applications yet.</p>}</section><section className="card"><div className="section-heading"><h3>Recent jobs</h3><Link to="/recruiter/jobs">Manage jobs</Link></div>{data.recentJobs.length ? data.recentJobs.map((job) => <div className="list-row" key={job._id}><div><strong>{job.title}</strong><p className="small-text">{job.location} · {job.applications?.length || 0} applications</p></div><Link to={`/recruiter/jobs/${job._id}`}>View</Link></div>) : <p className="empty">Post your first job.</p>}</section></div></div>;
}