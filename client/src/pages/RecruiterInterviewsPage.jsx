import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { recruiterService } from "../services/recruiterService.js";

const generateInstantMeetUrl = (candidateName = "") => {
  const cleanName = candidateName ? candidateName.replace(/[^a-zA-Z0-9]/g, "") : "";
  const uniqueId = `${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 7)}`;
  return `https://meet.jit.si/NextHire-Interview-${cleanName ? `${cleanName}-` : ""}${uniqueId}`;
};

export default function RecruiterInterviewsPage() {
  const [searchParams] = useSearchParams();
  const preselectedAppId = searchParams.get("application");

  const [interviews, setInterviews] = useState([]);
  const [applications, setApplications] = useState([]);
  const [error, setError] = useState("");
  const [copiedId, setCopiedId] = useState(null);
  const [meetFeedback, setMeetFeedback] = useState("");
  const [form, setForm] = useState({
    application: preselectedAppId || "",
    scheduledAt: "",
    type: "online",
    meetingLink: "",
    location: "",
    interviewer: "",
    notes: "",
  });

  const load = () =>
    recruiterService
      .interviews()
      .then((response) => setInterviews(response.data || []))
      .catch((err) => setError(err.message));

  useEffect(() => {
    load();
    recruiterService
      .applications()
      .then((response) => {
        const apps = response.data || [];
        setApplications(apps);
        if (preselectedAppId) {
          const target = apps.find((a) => a._id === preselectedAppId);
          if (target) {
            const candName = target.applicant
              ? `${target.applicant.firstName || ""}${target.applicant.lastName || ""}`
              : "";
            setForm((prev) => ({
              ...prev,
              application: preselectedAppId,
              meetingLink: prev.type === "online" ? generateInstantMeetUrl(candName) : prev.meetingLink,
            }));
            setMeetFeedback("⚡ Pre-selected candidate for interview scheduling!");
            setTimeout(() => setMeetFeedback(""), 3500);
          }
        }
      })
      .catch((err) => setError(err.message));

    // Auto-initialize form with a fresh live instant meeting room
    setForm((prev) => ({
      ...prev,
      meetingLink: prev.meetingLink || generateInstantMeetUrl(),
    }));
  }, [preselectedAppId]);

  const change = (key, value) => {
    setForm((prev) => {
      const next = { ...prev, [key]: value };
      if (key === "type") {
        if (value === "online" && !prev.meetingLink) {
          next.meetingLink = generateInstantMeetUrl();
          setMeetFeedback("⚡ Live Instant Video Room ready!");
          setTimeout(() => setMeetFeedback(""), 3000);
        }
      }
      return next;
    });
  };

  const handleCandidateChange = (appId) => {
    const app = applications.find((a) => a._id === appId);
    const candidateName = app?.applicant ? `${app.applicant.firstName || ""}${app.applicant.lastName || ""}` : "";
    setForm((prev) => ({
      ...prev,
      application: appId,
      meetingLink: prev.type === "online" ? generateInstantMeetUrl(candidateName) : prev.meetingLink,
    }));
    if (form.type === "online") {
      setMeetFeedback("⚡ Live Video Room customized for candidate!");
      setTimeout(() => setMeetFeedback(""), 3000);
    }
  };

  const handleGenerateInstantMeeting = () => {
    const app = applications.find((a) => a._id === form.application);
    const candidateName = app?.applicant ? `${app.applicant.firstName || ""}${app.applicant.lastName || ""}` : "";
    const newLink = generateInstantMeetUrl(candidateName);
    setForm((prev) => ({ ...prev, meetingLink: newLink }));
    setMeetFeedback("⚡ Fresh Live Video Room generated!");
    setTimeout(() => setMeetFeedback(""), 3000);
  };

  const copyToClipboard = (text, id) => {
    if (!text) return;
    navigator.clipboard.writeText(text).then(() => {
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    }).catch(() => {});
  };

  const submit = async (event) => {
    event.preventDefault();
    try {
      await recruiterService.createInterview(form);
      setForm({
        application: "",
        scheduledAt: "",
        type: "online",
        meetingLink: generateInstantMeetUrl(),
        location: "",
        interviewer: "",
        notes: "",
      });
      setMeetFeedback("");
      await load();
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    }
  };

  const setStatus = async (id, status) => {
    try {
      await recruiterService.updateInterview(id, { status });
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <h2>Interviews</h2>
      <p className="subtitle">Schedule and manage interviews for your applications.</p>
      {error && <div className="alert alert-error">{error}</div>}

      <form className="card form-grid" onSubmit={submit}>
        <h3 className="full">Schedule interview</h3>
        <div className="field">
          <label>Candidate</label>
          <select value={form.application} onChange={(e) => handleCandidateChange(e.target.value)} required>
            <option value="">Select candidate</option>
            {applications.map((application) => {
              const candidate = application.applicant;
              return (
                <option key={application._id} value={application._id}>
                  {candidate?.firstName} {candidate?.lastName} ({application.job?.title || "Role unavailable"})
                </option>
              );
            })}
          </select>
        </div>
        <div className="field">
          <label>Date and time</label>
          <input type="datetime-local" value={form.scheduledAt} onChange={(e) => change("scheduledAt", e.target.value)} required />
        </div>
        <div className="field">
          <label>Type</label>
          <select
            value={form.type}
            onChange={(e) => change("type", e.target.value)}
          >
            <option value="online">Online (Live Video Call)</option>
            <option value="offline">Offline (In-Person)</option>
          </select>
        </div>

        <div className="field">
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6, flexWrap: "wrap", gap: 6 }}>
            <label style={{ margin: 0 }}>Meeting link</label>
            {form.type === "online" && (
              <button
                type="button"
                className="btn btn-secondary btn-small"
                onClick={handleGenerateInstantMeeting}
                style={{
                  fontSize: 11,
                  padding: "3px 10px",
                  background: "#eff6ff",
                  color: "#1d4ed8",
                  borderColor: "#bfdbfe",
                  display: "inline-flex",
                  alignItems: "center",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
                title="Generate a brand new instant live video room"
              >
                ⚡ Generate Live Room
              </button>
            )}
          </div>

          <div style={{ display: "flex", gap: 6, alignItems: "stretch" }}>
            <input
              placeholder={form.type === "online" ? "https://meet.jit.si/NextHire-Interview-xxx" : "N/A for offline"}
              value={form.meetingLink}
              onChange={(e) => change("meetingLink", e.target.value)}
              disabled={form.type !== "online"}
              required={form.type === "online"}
              style={{ flex: 1 }}
            />
            {form.type === "online" && form.meetingLink && (
              <button
                type="button"
                className="btn btn-secondary btn-small"
                onClick={() => copyToClipboard(form.meetingLink, "form")}
                title="Copy meeting link to clipboard"
                style={{ whiteSpace: "nowrap", minWidth: 70 }}
              >
                {copiedId === "form" ? "✓ Copied" : "📋 Copy"}
              </button>
            )}
          </div>

          {meetFeedback && (
            <p style={{ marginTop: 4, fontSize: 11.5, color: "#16a34a", fontWeight: 600 }}>
              {meetFeedback}
            </p>
          )}

          {form.type === "online" && !meetFeedback && (
            <div style={{ marginTop: 4, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 6 }}>
              <p className="small-text" style={{ margin: 0, fontSize: 11, color: "#64748b" }}>
                💡 100% live room ready. No login or codes required for you or the candidate.
              </p>
              <a
                href="https://meet.google.com/new"
                target="_blank"
                rel="noreferrer"
                style={{ fontSize: 11, color: "#2563eb", textDecoration: "underline" }}
                title="Prefer Google Meet? Launch a room and paste it here"
              >
                Prefer Google Meet? Launch room
              </a>
            </div>
          )}
        </div>

        <div className="field">
          <label>Location</label>
          <input
            value={form.location}
            onChange={(e) => change("location", e.target.value)}
            placeholder={form.type === "offline" ? "e.g. Office HQ, Room 402" : "Optional for online"}
          />
        </div>
        <div className="field">
          <label>Interviewer</label>
          <input
            value={form.interviewer}
            onChange={(e) => change("interviewer", e.target.value)}
            placeholder="e.g. Senior Tech Lead"
          />
        </div>
        <div className="field full">
          <label>Notes</label>
          <textarea
            value={form.notes}
            onChange={(e) => change("notes", e.target.value)}
            placeholder="Instructions or agenda for candidate..."
          />
        </div>
        <div className="field full">
          <button className="btn btn-primary">Schedule interview</button>
        </div>
      </form>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Candidate</th>
              <th>Job</th>
              <th>Date</th>
              <th>Type / Room</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {interviews.map((interview) => (
              <tr key={interview._id}>
                <td>
                  <strong>{interview.candidate?.firstName} {interview.candidate?.lastName}</strong>
                  <div className="small-text">{interview.candidate?.email}</div>
                </td>
                <td>{interview.job?.title}</td>
                <td>{new Date(interview.scheduledAt).toLocaleString()}</td>
                <td>
                  <div style={{ display: "flex", flexDirection: "column", gap: 6, alignItems: "flex-start" }}>
                    <span className="chip" style={{ textTransform: "capitalize", fontSize: 11 }}>
                      {interview.type === "online" ? "🌐 Live Video" : "🏢 Offline"}
                    </span>
                    {interview.type === "online" && interview.meetingLink && (
                      <div style={{ display: "inline-flex", gap: 4, alignItems: "center", flexWrap: "wrap" }}>
                        <a
                          href={interview.meetingLink}
                          target="_blank"
                          rel="noreferrer"
                          className="btn btn-primary btn-small"
                          style={{ fontSize: 11, padding: "2px 8px", textDecoration: "none" }}
                          title="Join this live interview video room"
                        >
                          📹 Join Room
                        </a>
                        <button
                          type="button"
                          className="btn btn-secondary btn-small"
                          style={{ fontSize: 11, padding: "2px 6px" }}
                          onClick={() => copyToClipboard(interview.meetingLink, interview._id)}
                          title="Copy meeting link"
                        >
                          {copiedId === interview._id ? "✓" : "📋"}
                        </button>
                      </div>
                    )}
                    {interview.type === "offline" && interview.location && (
                      <span className="small-text" style={{ fontSize: 11, color: "#64748b" }}>
                        📍 {interview.location}
                      </span>
                    )}
                  </div>
                </td>
                <td>
                  <span className={`chip status-${interview.status}`}>{interview.status}</span>
                  {interview.status === "declined" && interview.declineReason && (
                    <div style={{ fontSize: 11, color: "#991b1b", marginTop: 4, maxWidth: 220 }}>
                      <strong>Reason:</strong> {interview.declineReason}
                    </div>
                  )}
                </td>
                <td>
                  {interview.status === "scheduled" && (
                    <div style={{ display: "flex", gap: 6 }}>
                      <button className="btn btn-secondary btn-small" onClick={() => setStatus(interview._id, "completed")}>
                        Complete
                      </button>
                      <button className="btn btn-danger btn-small" onClick={() => setStatus(interview._id, "cancelled")}>
                        Cancel
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
            {!interviews.length && (
              <tr>
                <td colSpan="6">
                  <div className="empty">No interviews scheduled.</div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}