import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { authService } from "../services/authService.js";

export default function ApplyModal({ show, onClose, job, user, onApplied }) {
  const navigate = useNavigate();
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);
  if (!show || !job) return null;
  const hasResume = Boolean(user?.profile?.resume);

  const apply = async () => {
    setLoading(true); setStatus("");
    try {
      await authService.applyToJob(job._id);
      setStatus("Application submitted");
      onApplied?.();
      setTimeout(onClose, 500);
    } catch (err) {
      setStatus(err?.response?.status === 409 ? "Already applied to this job" : (err.message || "Application failed"));
    } finally { setLoading(false); }
  };

  return <div className="modal-backdrop" onClick={onClose}><div className="modal" onClick={(e) => e.stopPropagation()}>
    <div className="modal-header"><h3>Apply for {job.title}</h3><button type="button" className="modal-close" onClick={onClose}>×</button></div>
    {!hasResume ? <><div className="alert alert-warning">Please upload your resume before applying.</div><button className="btn btn-secondary" onClick={() => { onClose(); navigate("/profile/resume"); }}>Upload Resume</button></> : <>
      <p className="subtitle">You are applying as <strong>{user.firstName} {user.lastName}</strong> with resume: <strong>{user.profile.resumeOriginalName || "Uploaded resume"}</strong>.</p>
      {status && <div className={status.startsWith("Application submitted") ? "alert alert-success" : "alert alert-warning"}>{status}</div>}
      <div className="modal-actions"><button className="btn btn-secondary" onClick={onClose}>Cancel</button><button className="btn btn-primary" onClick={apply} disabled={loading}>{loading ? "Submitting..." : "Confirm Apply"}</button></div>
    </>}
  </div></div>;
}