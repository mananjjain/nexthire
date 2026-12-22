import { useEffect, useState } from "react";
import { authService } from "../services/authService.js";

const dateFormatter = new Intl.DateTimeFormat(undefined, {
  dateStyle: "full",
  timeStyle: "short",
});

export default function MyInterviewsPage() {
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [decliningId, setDecliningId] = useState(null);
  const [declineReason, setDeclineReason] = useState("");
  const [declineError, setDeclineError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const loadInterviews = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await authService.getMyInterviews();
      setInterviews(response.data || []);
    } catch (err) {
      setError(err.message || "Could not load interviews.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInterviews();
  }, []);

  const handleDeclineSubmit = async (interviewId) => {
    if (!declineReason.trim()) {
      setDeclineError("Decline reason is required.");
      return;
    }
    setSubmitting(true);
    setDeclineError("");
    try {
      await authService.declineInterview(interviewId, declineReason.trim());
      setDecliningId(null);
      setDeclineReason("");
      await loadInterviews();
    } catch (err) {
      setDeclineError(err.message || "Failed to decline interview.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="toolbar">
        <div>
          <h2>My interviews</h2>
          <p className="subtitle">See when and where your interviews are scheduled.</p>
        </div>
        <button className="btn btn-secondary" onClick={loadInterviews} disabled={loading}>
          {loading ? "Loading..." : "Refresh"}
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {loading ? (
        <div className="card">Loading interviews...</div>
      ) : interviews.length ? (
        <div className="application-list">
          {interviews.map((interview) => (
            <div className="card application-row" key={interview._id}>
              <div className="application-main">
                <strong style={{ fontSize: 16 }}>{interview.job?.title || "Job unavailable"}</strong>
                <p className="small-text" style={{ marginTop: 4 }}>
                  {interview.job?.location || "Location unavailable"} ·{" "}
                  {interview.type === "online" ? "Online interview" : "In-person interview"}
                </p>
                <p className="small-text">
                  {interview.recruiter
                    ? `Interviewer: ${interview.recruiter.firstName} ${interview.recruiter.lastName}`
                    : "Interviewer unavailable"}
                </p>
                <time style={{ display: "block", margin: "6px 0", fontWeight: 600, color: "#2563eb" }}>
                  {dateFormatter.format(new Date(interview.scheduledAt))}
                </time>
                {interview.type === "online" && interview.meetingLink && interview.status === "scheduled" && (
                  <div style={{ marginTop: 8, display: "flex", gap: 8, alignItems: "center" }}>
                    <a
                      className="btn btn-primary btn-small"
                      href={interview.meetingLink}
                      target="_blank"
                      rel="noreferrer"
                      style={{ display: "inline-flex", alignItems: "center", gap: 6, fontWeight: 600 }}
                    >
                      📹 Join Live Video Interview
                    </a>
                    <span style={{ fontSize: 11.5, color: "#16a34a", fontWeight: 500 }}>
                      ● Room is live
                    </span>
                  </div>
                )}
                {interview.type === "offline" && interview.location && (
                  <p className="small-text">Venue: {interview.location}</p>
                )}
                {interview.notes && <p className="small-text">Notes: {interview.notes}</p>}

                {interview.status === "declined" && interview.declineReason && (
                  <div style={{
                    marginTop: 10,
                    padding: "8px 12px",
                    background: "#fef2f2",
                    border: "1px solid #fecaca",
                    borderRadius: 8,
                    color: "#991b1b",
                    fontSize: 13
                  }}>
                    <strong>Decline Reason:</strong> {interview.declineReason}
                  </div>
                )}

                {/* Inline Decline Form */}
                {decliningId === interview._id && (
                  <div style={{
                    marginTop: 12,
                    padding: 14,
                    background: "#fff1f2",
                    border: "1px solid #fecdd3",
                    borderRadius: 10,
                  }}>
                    <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#9f1239", marginBottom: 6 }}>
                      Reason for declining interview <span style={{ color: "#e11d48" }}>*</span>
                    </label>
                    <textarea
                      placeholder="Please explain why you are unable to attend..."
                      value={declineReason}
                      onChange={(e) => {
                        setDeclineReason(e.target.value);
                        if (declineError) setDeclineError("");
                      }}
                      rows={3}
                      style={{
                        width: "100%",
                        padding: 10,
                        border: "1px solid #fda4af",
                        borderRadius: 8,
                        fontSize: 13,
                        background: "#fff",
                        color: "#0f172a",
                        boxSizing: "border-box",
                        marginBottom: 8,
                      }}
                    />
                    {declineError && (
                      <div style={{ color: "#e11d48", fontSize: 12, marginBottom: 8, fontWeight: 600 }}>
                        ⚠️ {declineError}
                      </div>
                    )}
                    <div style={{ display: "flex", gap: 8 }}>
                      <button
                        className="btn btn-danger btn-small"
                        onClick={() => handleDeclineSubmit(interview._id)}
                        disabled={submitting}
                      >
                        {submitting ? "Submitting..." : "Confirm Decline"}
                      </button>
                      <button
                        className="btn btn-secondary btn-small"
                        onClick={() => {
                          setDecliningId(null);
                          setDeclineReason("");
                          setDeclineError("");
                        }}
                        disabled={submitting}
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span className={`chip status-${interview.status}`}>{interview.status}</span>
                {interview.status === "scheduled" && decliningId !== interview._id && (
                  <button
                    className="chip chip-red"
                    style={{
                      cursor: "pointer",
                      fontSize: 12,
                      fontWeight: 600,
                      padding: "3px 10px",
                      borderRadius: 999,
                      lineHeight: 1.4,
                      transition: "all 0.15s ease",
                    }}
                    onClick={() => {
                      setDecliningId(interview._id);
                      setDeclineReason("");
                      setDeclineError("");
                    }}
                  >
                    Decline Interview
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="card empty">No interviews scheduled yet.</div>
      )}
    </div>
  );
}
