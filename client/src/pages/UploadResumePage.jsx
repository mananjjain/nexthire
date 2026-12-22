import { useRef, useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import { authService } from "../services/authService.js";

export default function UploadResumePage() {
  const { user, refreshMe } = useAuth();
  const inputRef = useRef(null);
  const [file, setFile] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const formatFileSize = (bytes) => {
    if (!bytes && bytes !== 0) return "";
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const getFileExtension = (name) => {
    return name?.split(".").pop()?.toUpperCase() || "FILE";
  };

  const chooseFile = (candidate) => {
    setError("");
    setMessage("");
    if (!candidate) return;

    if (!/\.(pdf|doc|docx)$/i.test(candidate.name)) {
      setError("Only PDF, DOC, and DOCX files are allowed.");
      return;
    }
    if (candidate.size > 5 * 1024 * 1024) {
      setError("Resume must be 5 MB or smaller.");
      return;
    }
    setFile(candidate);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      chooseFile(e.dataTransfer.files[0]);
    }
  };

  const removeFile = (e) => {
    e.stopPropagation();
    setFile(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  const upload = async () => {
    if (!file) return;
    setLoading(true);
    setError("");
    setMessage("");

    try {
      await authService.uploadResume(file);
      await refreshMe();
      setMessage(`Resume uploaded: ${file.name}`);
      setFile(null);
      if (inputRef.current) inputRef.current.value = "";
    } catch (err) {
      setError(err.message || "Resume upload failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h2>Upload Resume</h2>
      <p className="subtitle">Upload the resume you want to use when applying for jobs.</p>

      {error && <div className="alert alert-error">{error}</div>}
      {message && <div className="alert alert-success">{message}</div>}

      <div className="card">
        <h3>Resume file</h3>
        <p className="small-text" style={{ marginBottom: "14px" }}>
          Upload your resume in PDF, DOC, or DOCX format (up to 5 MB).
        </p>

        {/* Drag & Drop Zone */}
        <div
          className={`dropzone-container ${isDragging ? "is-dragging" : ""}`}
          onDragOver={handleDragOver}
          onDragEnter={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => inputRef.current?.click()}
        >
          <div className="dropzone-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="17 8 12 3 7 8" />
              <line x1="12" y1="3" x2="12" y2="15" />
            </svg>
          </div>
          <div className="dropzone-title">
            Drag & drop your resume here, or <span className="dropzone-link">browse</span>
          </div>
          <div className="dropzone-subtitle">
            Supports PDF, DOC, DOCX up to 5 MB
          </div>
          <input
            ref={inputRef}
            type="file"
            accept=".pdf,.doc,.docx"
            style={{ display: "none" }}
            onChange={(event) => chooseFile(event.target.files?.[0])}
          />
        </div>

        {/* Selected File Card */}
        {file && (
          <div className="selected-file-card">
            <div className="selected-file-info">
              <div className="selected-file-badge">{getFileExtension(file.name)}</div>
              <div>
                <div className="selected-file-name">{file.name}</div>
                <div className="selected-file-size">{formatFileSize(file.size)}</div>
              </div>
            </div>
            <button
              type="button"
              className="btn-remove-file"
              onClick={removeFile}
              title="Remove file"
            >
              ✕
            </button>
          </div>
        )}

        <div style={{ marginTop: "16px" }}>
          <button
            type="button"
            className="btn btn-primary"
            onClick={upload}
            disabled={!file || loading}
          >
            {loading ? "Uploading..." : "Upload Resume"}
          </button>
        </div>
      </div>

      {user?.profile?.resume && (
        <div className="card current-resume">
          <div>
            <h3>Current resume</h3>
            <p className="small-text">{user.profile.resumeOriginalName || "Uploaded resume"}</p>
          </div>
          <a href={user.profile.resume} target="_blank" rel="noreferrer" className="btn btn-secondary">
            View Resume
          </a>
        </div>
      )}
    </div>
  );
}
