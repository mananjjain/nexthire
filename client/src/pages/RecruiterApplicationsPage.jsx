import { useEffect, useState } from "react";
import { recruiterService } from "../services/recruiterService.js";

export default function RecruiterApplicationsPage() {
  const [applications, setApplications] = useState([]);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  const load = () =>
    recruiterService
      .applications(status ? { status } : {})
      .then((response) => setApplications(response.data || []))
      .catch((err) => setError(err.message));

  useEffect(() => {
    load();
  }, [status]);

  const update = async (id, nextStatus) => {
    try {
      await recruiterService.updateApplicationStatus(id, nextStatus);
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  const filterButtons = [
    ["", "All"],
    ["pending", "Pending"],
    ["accepted", "Accepted"],
    ["rejected", "Rejected"],
  ];

  return (
    <div>
      <div className="page-heading">
        <div>
          <h2>Applications</h2>
          <p className="subtitle">Review candidates who applied to your jobs.</p>
        </div>
        <div className="status-filter">
          {filterButtons.map(([value, label]) => (
            <button
              key={value || "all"}
              className={status === value ? "selected" : ""}
              onClick={() => setStatus(value)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Candidate</th>
              <th>Job</th>
              <th>Experience</th>
              <th>Skills</th>
              <th>Applied</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {applications.map((application) => {
              const candidate = application.applicant;
              return (
                <tr key={application._id}>
                  <td>
                    <strong>
                      {candidate?.firstName} {candidate?.lastName}
                    </strong>
                  </td>
                  <td>{application.job?.title}</td>
                  <td>{candidate?.experience ?? 0} yrs</td>
                  <td>{(candidate?.profile?.skills || []).join(", ") || "-"}</td>
                  <td>{new Date(application.createdAt).toLocaleDateString()}</td>
                  <td>
                    <span className={`chip status-${application.status}`}>{application.status}</span>
                  </td>
                  <td>
                    <div className="application-actions">
                      <button
                        className={application.status === "pending" ? "selected" : ""}
                        onClick={() => update(application._id, "pending")}
                      >
                        Pending
                      </button>
                      <button
                        className={application.status === "accepted" ? "selected accepted" : "accepted"}
                        onClick={() => update(application._id, "accepted")}
                      >
                        Accept
                      </button>
                      <button
                        className={application.status === "rejected" ? "selected rejected" : "rejected"}
                        onClick={() => update(application._id, "rejected")}
                      >
                        Reject
                      </button>
                      {candidate?.profile?.resume && (
                        <a href={candidate.profile.resume} target="_blank" rel="noreferrer">
                          Resume
                        </a>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
            {!applications.length && (
              <tr>
                <td colSpan="7">
                  <div className="empty">No applications found.</div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}