import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { recruiterService } from "../services/recruiterService.js";
import { authService } from "../services/authService.js";

export default function RecruiterProfilePage() {
  const { refreshMe } = useAuth();
  const logoInputRef = useRef(null);
  const photoInputRef = useRef(null);

  const [activeTab, setActiveTab] = useState("company"); // 'company' | 'recruiter' | 'preview'
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [logoUploading, setLogoUploading] = useState(false);
  const [photoUploading, setPhotoUploading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [form, setForm] = useState({
    // Recruiter personal info
    firstName: "",
    lastName: "",
    phoneNumber: "",
    designation: "",
    location: "",
    bio: "",
    profilePhoto: "",
    // Company info
    companyName: "",
    companyDescription: "",
    website: "",
    companyLocation: "",
    logo: "",
  });

  const [existingCompany, setExistingCompany] = useState(null);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      setError("");
      const res = await recruiterService.profile();
      const profileData = res?.data || res;
      const user = profileData?.user || {};
      const company = profileData?.company || {};
      setExistingCompany(company?._id ? company : null);

      setForm({
        firstName: user.firstName || "",
        lastName: user.lastName || "",
        phoneNumber: user.phoneNumber || "",
        designation: user.profile?.designation || profileData?.recruiter?.designation || "",
        location: user.profile?.location || profileData?.recruiter?.location || "",
        bio: user.profile?.bio || "",
        profilePhoto: user.profile?.profilePhoto || "",
        companyName: company.name || "",
        companyDescription: company.description || "",
        website: company.website || "",
        companyLocation: company.location || "",
        logo: company.logo || "",
      });
    } catch (err) {
      console.error("Failed to load recruiter profile:", err);
      setError(err?.message || "Failed to load profile details.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const change = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (message) setMessage("");
  };

  const handleLogoUpload = async (file) => {
    if (!file) return;
    setLogoUploading(true);
    setError("");
    setMessage("");
    try {
      const res = await recruiterService.uploadLogo(file);
      const uploadedUrl = res?.data?.logo || res?.logo;
      if (uploadedUrl) {
        setForm((prev) => ({ ...prev, logo: uploadedUrl }));
        setMessage("Company logo uploaded successfully!");
      }
    } catch (err) {
      console.error("Failed to upload company logo:", err);
      setError(err?.message || "Failed to upload company logo.");
    } finally {
      setLogoUploading(false);
    }
  };

  const handlePhotoUpload = async (file) => {
    if (!file) return;
    setPhotoUploading(true);
    setError("");
    setMessage("");
    try {
      const res = await authService.uploadProfilePhoto(file);
      const uploadedUrl = res?.data?.profile?.profilePhoto || res?.data?.profilePhoto || res?.profilePhoto;
      if (uploadedUrl) {
        setForm((prev) => ({ ...prev, profilePhoto: uploadedUrl }));
      }
      await refreshMe();
      setMessage("Recruiter profile photo updated!");
    } catch (err) {
      console.error("Failed to upload recruiter photo:", err);
      setError(err?.message || "Failed to upload profile photo.");
    } finally {
      setPhotoUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (!form.companyName.trim()) {
      setError("Company name is required.");
      setActiveTab("company");
      return;
    }

    if (!form.firstName.trim() || !form.lastName.trim()) {
      setError("First and Last name are required.");
      setActiveTab("recruiter");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        phoneNumber: form.phoneNumber,
        profile: {
          designation: form.designation.trim(),
          location: form.location.trim(),
          bio: form.bio.trim(),
          profilePhoto: form.profilePhoto.trim(),
        },
        company: {
          name: form.companyName.trim(),
          description: form.companyDescription.trim(),
          website: form.website.trim(),
          location: form.companyLocation.trim(),
          logo: form.logo.trim(),
        },
      };

      await recruiterService.updateProfile(payload);
      await refreshMe();
      setMessage("Company profile & recruiter information saved successfully!");
      setExistingCompany((prev) => ({ ...(prev || {}), name: form.companyName }));
    } catch (err) {
      console.error("Failed to update profile:", err);
      setError(err?.message || "Failed to save profile changes.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="auth-loading" style={{ minHeight: "50vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16 }}>
        <div className="skeleton-count" style={{ width: 48, height: 48, borderRadius: "50%" }} />
        <p style={{ color: "#64748b", fontWeight: 500 }}>Loading company & recruiter profile...</p>
      </div>
    );
  }

  const companyInitials = form.companyName ? form.companyName.slice(0, 2).toUpperCase() : "CO";
  const recruiterInitials = `${form.firstName?.[0] || ""}${form.lastName?.[0] || ""}`.toUpperCase() || "RC";

  return (
    <div className="company-profile-page">
      {/* Top Header */}
      <div className="page-heading" style={{ marginBottom: 20 }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <h2>Company Profile</h2>
            <span className="chip chip-green" style={{ fontSize: 11 }}>
              ● Verified Employer
            </span>
          </div>
          <p className="subtitle">
            Manage your company public branding, headquarters info, and recruiter contact details.
          </p>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <Link to="/recruiter/jobs" className="btn btn-secondary">
            View My Jobs
          </Link>
          <Link to="/recruiter/jobs/new" className="btn btn-primary">
            + Post Job
          </Link>
        </div>
      </div>

      {/* Alerts */}
      {error && (
        <div className="alert alert-error" style={{ marginBottom: 16, display: "flex", alignItems: "center", gap: 8 }}>
          <span>⚠️</span> <span>{error}</span>
        </div>
      )}
      {message && (
        <div className="alert alert-success" style={{ marginBottom: 16, display: "flex", alignItems: "center", gap: 8 }}>
          <span>✅</span> <span>{message}</span>
        </div>
      )}

      {/* Hero Brand Identity Card */}
      <div className="card company-hero-card" style={{ padding: 0, overflow: "hidden", marginBottom: 24, border: "1px solid #e2e8f0" }}>
        <div
          style={{
            height: 120,
            background: "linear-gradient(135deg, #1e3a8a 0%, #3b82f6 50%, #06b6d4 100%)",
            position: "relative",
          }}
        >
          <div
            style={{
              position: "absolute",
              bottom: 12,
              right: 16,
              background: "rgba(255,255,255,0.2)",
              backdropFilter: "blur(6px)",
              color: "#fff",
              padding: "4px 10px",
              borderRadius: 6,
              fontSize: 12,
              fontWeight: 500,
            }}
          >
            🏢 Recruiter Workspace
          </div>
        </div>

        <div style={{ padding: "0 24px 24px 24px", position: "relative" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: 16, marginTop: -45 }}>
            <div style={{ display: "flex", alignItems: "flex-end", gap: 18 }}>
              {/* Company Logo Display */}
              <div
                style={{
                  width: 90,
                  height: 90,
                  borderRadius: 16,
                  border: "4px solid #fff",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                  backgroundColor: "#ffffff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  overflow: "hidden",
                  flexShrink: 0,
                }}
              >
                {form.logo ? (
                  <img
                    src={form.logo}
                    alt={form.companyName || "Company logo"}
                    style={{ width: "100%", height: "100%", objectFit: "contain", padding: 4 }}
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = "https://placehold.co/100x100?text=" + companyInitials;
                    }}
                  />
                ) : (
                  <span style={{ fontSize: 28, fontWeight: 700, color: "#2563eb" }}>{companyInitials}</span>
                )}
              </div>

              <div>
                <h3 style={{ fontSize: 22, fontWeight: 700, color: "#0f172a", marginBottom: 4 }}>
                  {form.companyName || "Your Company Name"}
                </h3>
                <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap", fontSize: 13, color: "#64748b" }}>
                  <span>📍 {form.companyLocation || "Location not set"}</span>
                  {form.website && (
                    <a
                      href={form.website.startsWith("http") ? form.website : `https://${form.website}`}
                      target="_blank"
                      rel="noreferrer"
                      style={{ color: "#2563eb", textDecoration: "none", display: "inline-flex", alignItems: "center", gap: 4 }}
                    >
                      🌐 {form.website.replace(/^https?:\/\//, "")} ↗
                    </a>
                  )}
                  <span>👤 {form.firstName} {form.lastName} ({form.designation || "Hiring Lead"})</span>
                </div>
              </div>
            </div>

            <div style={{ display: "flex", gap: 8 }}>
              <button
                type="button"
                className={`btn ${activeTab === "company" ? "btn-primary" : "btn-secondary"} btn-small`}
                onClick={() => setActiveTab("company")}
              >
                🏢 Company Info
              </button>
              <button
                type="button"
                className={`btn ${activeTab === "recruiter" ? "btn-primary" : "btn-secondary"} btn-small`}
                onClick={() => setActiveTab("recruiter")}
              >
                👤 Recruiter Profile
              </button>
              <button
                type="button"
                className={`btn ${activeTab === "preview" ? "btn-primary" : "btn-secondary"} btn-small`}
                onClick={() => setActiveTab("preview")}
              >
                👁️ Live Candidate View
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Tabs / Content */}
      {activeTab === "preview" ? (
        /* Preview Tab */
        <div className="card" style={{ padding: 24 }}>
          <div className="section-heading" style={{ marginBottom: 16 }}>
            <div>
              <h3 style={{ fontSize: 18, fontWeight: 700 }}>Candidate-Facing Public Preview</h3>
              <p className="small-text" style={{ color: "#64748b" }}>
                This is how job seekers see your company when browsing jobs and reading listings.
              </p>
            </div>
            <button
              type="button"
              className="btn btn-secondary btn-small"
              onClick={() => setActiveTab("company")}
            >
              ✏️ Edit Details
            </button>
          </div>

          <div
            style={{
              border: "1px solid #e2e8f0",
              borderRadius: 12,
              padding: 24,
              backgroundColor: "#f8fafc",
              maxWidth: 720,
              margin: "0 auto",
            }}
          >
            <div style={{ display: "flex", alignItems: "flex-start", gap: 18, marginBottom: 20 }}>
              <div
                style={{
                  width: 72,
                  height: 72,
                  borderRadius: 12,
                  backgroundColor: "#fff",
                  border: "1px solid #e2e8f0",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  overflow: "hidden",
                  boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
                }}
              >
                {form.logo ? (
                  <img src={form.logo} alt="Logo" style={{ width: "100%", height: "100%", objectFit: "contain", padding: 4 }} />
                ) : (
                  <span style={{ fontSize: 24, fontWeight: 700, color: "#2563eb" }}>{companyInitials}</span>
                )}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <h4 style={{ fontSize: 20, fontWeight: 700, color: "#1e293b", margin: 0 }}>
                    {form.companyName || "Untitled Company"}
                  </h4>
                  <span className="chip chip-green" style={{ fontSize: 11 }}>Active Hiring</span>
                </div>
                <p style={{ margin: "4px 0 0 0", color: "#64748b", fontSize: 13 }}>
                  📍 {form.companyLocation || "Headquarters location not specified"}
                </p>
                {form.website && (
                  <p style={{ margin: "4px 0 0 0", fontSize: 13 }}>
                    <a
                      href={form.website.startsWith("http") ? form.website : `https://${form.website}`}
                      target="_blank"
                      rel="noreferrer"
                      style={{ color: "#2563eb" }}
                    >
                      {form.website}
                    </a>
                  </p>
                )}
              </div>
            </div>

            <div style={{ background: "#ffffff", padding: 18, borderRadius: 8, border: "1px solid #e2e8f0", marginBottom: 16 }}>
              <h5 style={{ fontSize: 14, fontWeight: 600, color: "#334155", marginBottom: 8 }}>About Us</h5>
              <p style={{ fontSize: 14, color: "#475569", lineHeight: 1.6, margin: 0, whiteSpace: "pre-line" }}>
                {form.companyDescription || "No company description provided yet. Add a short bio to attract top candidates!"}
              </p>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "14px 18px", background: "#ffffff", borderRadius: 8, border: "1px solid #e2e8f0" }}>
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: "50%",
                  background: "linear-gradient(135deg, #3b82f6, #1d4ed8)",
                  color: "#fff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: 700,
                  overflow: "hidden",
                }}
              >
                {form.profilePhoto ? (
                  <img src={form.profilePhoto} alt="Recruiter" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                ) : (
                  <span>{recruiterInitials}</span>
                )}
              </div>
              <div>
                <strong style={{ fontSize: 14, color: "#1e293b" }}>
                  {form.firstName} {form.lastName}
                </strong>
                <p style={{ margin: 0, fontSize: 12, color: "#64748b" }}>
                  {form.designation || "Recruiter & Talent Acquisition"} · {form.location || "Recruiter Team"}
                </p>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Edit Form */
        <form onSubmit={handleSubmit}>
          {activeTab === "company" && (
            <div className="card" style={{ padding: 24, marginBottom: 20 }}>
              <div className="section-heading" style={{ marginBottom: 20 }}>
                <div>
                  <h3 style={{ fontSize: 18, fontWeight: 700 }}>Company Information</h3>
                  <p className="small-text" style={{ color: "#64748b" }}>
                    Configure the public details of your hiring organization.
                  </p>
                </div>
                <span className="chip chip-blue">Step 1 of 2</span>
              </div>

              {/* Logo Upload Section */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 20,
                  padding: 16,
                  backgroundColor: "#f8fafc",
                  borderRadius: 12,
                  border: "1px dashed #cbd5e1",
                  marginBottom: 20,
                }}
              >
                <div
                  style={{
                    width: 72,
                    height: 72,
                    borderRadius: 12,
                    backgroundColor: "#fff",
                    border: "1px solid #e2e8f0",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    overflow: "hidden",
                    flexShrink: 0,
                  }}
                >
                  {form.logo ? (
                    <img src={form.logo} alt="Company logo preview" style={{ width: "100%", height: "100%", objectFit: "contain", padding: 4 }} />
                  ) : (
                    <span style={{ fontSize: 24, fontWeight: 700, color: "#2563eb" }}>{companyInitials}</span>
                  )}
                </div>

                <div style={{ flex: 1 }}>
                  <h4 style={{ fontSize: 14, fontWeight: 600, color: "#1e293b", marginBottom: 2 }}>Company Logo</h4>
                  <p className="small-text" style={{ color: "#64748b", marginBottom: 8 }}>
                    Upload a high-resolution PNG, JPG, SVG, or WEBP (Max 3 MB) or enter a direct image URL.
                  </p>
                  <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                    <input
                      ref={logoInputRef}
                      type="file"
                      accept="image/*"
                      style={{ display: "none" }}
                      onChange={(e) => handleLogoUpload(e.target.files?.[0])}
                    />
                    <button
                      type="button"
                      className="btn btn-secondary btn-small"
                      onClick={() => logoInputRef.current?.click()}
                      disabled={logoUploading}
                    >
                      {logoUploading ? "Uploading..." : "📁 Upload Logo File"}
                    </button>
                    {form.logo && (
                      <button
                        type="button"
                        className="btn btn-secondary btn-small"
                        onClick={() => change("logo", "")}
                        style={{ color: "#ef4444" }}
                      >
                        Remove
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Company Form Grid */}
              <div className="form-grid">
                <div className="field">
                  <label>Company Name *</label>
                  <input
                    type="text"
                    value={form.companyName}
                    onChange={(e) => change("companyName", e.target.value)}
                    placeholder="e.g. Acme Corp, Google, Stripe"
                    required
                  />
                </div>

                <div className="field">
                  <label>Headquarters / Location</label>
                  <input
                    type="text"
                    value={form.companyLocation}
                    onChange={(e) => change("companyLocation", e.target.value)}
                    placeholder="e.g. San Francisco, CA or Remote"
                  />
                </div>

                <div className="field">
                  <label>Website URL</label>
                  <input
                    type="url"
                    value={form.website}
                    onChange={(e) => change("website", e.target.value)}
                    placeholder="e.g. https://example.com"
                  />
                </div>

                <div className="field">
                  <label>Logo Direct URL (Optional)</label>
                  <input
                    type="url"
                    value={form.logo}
                    onChange={(e) => change("logo", e.target.value)}
                    placeholder="e.g. https://example.com/logo.png"
                  />
                </div>

                <div className="field full">
                  <label>About the Company</label>
                  <textarea
                    rows={4}
                    value={form.companyDescription}
                    onChange={(e) => change("companyDescription", e.target.value)}
                    placeholder="Tell candidates about your mission, culture, technologies, and perks..."
                  />
                </div>
              </div>
            </div>
          )}

          {activeTab === "recruiter" && (
            <div className="card" style={{ padding: 24, marginBottom: 20 }}>
              <div className="section-heading" style={{ marginBottom: 20 }}>
                <div>
                  <h3 style={{ fontSize: 18, fontWeight: 700 }}>Recruiter Personal Details</h3>
                  <p className="small-text" style={{ color: "#64748b" }}>
                    Your personal information shown on job postings and interview communications.
                  </p>
                </div>
                <span className="chip chip-blue">Step 2 of 2</span>
              </div>

              {/* Recruiter Avatar Upload Section */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 20,
                  padding: 16,
                  backgroundColor: "#f8fafc",
                  borderRadius: 12,
                  border: "1px dashed #cbd5e1",
                  marginBottom: 20,
                }}
              >
                <div
                  style={{
                    width: 72,
                    height: 72,
                    borderRadius: "50%",
                    backgroundColor: "#2563eb",
                    color: "#fff",
                    border: "3px solid #fff",
                    boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    overflow: "hidden",
                    flexShrink: 0,
                    fontWeight: 700,
                    fontSize: 22,
                  }}
                >
                  {form.profilePhoto ? (
                    <img src={form.profilePhoto} alt="Recruiter photo" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  ) : (
                    <span>{recruiterInitials}</span>
                  )}
                </div>

                <div style={{ flex: 1 }}>
                  <h4 style={{ fontSize: 14, fontWeight: 600, color: "#1e293b", marginBottom: 2 }}>Profile Photo</h4>
                  <p className="small-text" style={{ color: "#64748b", marginBottom: 8 }}>
                    A professional photo helps candidates connect with you. Max 2 MB.
                  </p>
                  <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                    <input
                      ref={photoInputRef}
                      type="file"
                      accept="image/*"
                      style={{ display: "none" }}
                      onChange={(e) => handlePhotoUpload(e.target.files?.[0])}
                    />
                    <button
                      type="button"
                      className="btn btn-secondary btn-small"
                      onClick={() => photoInputRef.current?.click()}
                      disabled={photoUploading}
                    >
                      {photoUploading ? "Uploading..." : "📷 Upload Recruiter Photo"}
                    </button>
                    {form.profilePhoto && (
                      <button
                        type="button"
                        className="btn btn-secondary btn-small"
                        onClick={() => change("profilePhoto", "")}
                        style={{ color: "#ef4444" }}
                      >
                        Remove
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Recruiter Form Grid */}
              <div className="form-grid">
                <div className="field">
                  <label>First Name *</label>
                  <input
                    type="text"
                    value={form.firstName}
                    onChange={(e) => change("firstName", e.target.value)}
                    required
                  />
                </div>

                <div className="field">
                  <label>Last Name *</label>
                  <input
                    type="text"
                    value={form.lastName}
                    onChange={(e) => change("lastName", e.target.value)}
                    required
                  />
                </div>

                <div className="field">
                  <label>Phone Number *</label>
                  <input
                    type="tel"
                    value={form.phoneNumber}
                    onChange={(e) => change("phoneNumber", e.target.value)}
                    placeholder="e.g. 9876543210"
                    required
                  />
                </div>

                <div className="field">
                  <label>Designation / Title</label>
                  <input
                    type="text"
                    value={form.designation}
                    onChange={(e) => change("designation", e.target.value)}
                    placeholder="e.g. Senior Talent Acquisition Specialist"
                  />
                </div>

                <div className="field">
                  <label>Location</label>
                  <input
                    type="text"
                    value={form.location}
                    onChange={(e) => change("location", e.target.value)}
                    placeholder="e.g. New York, NY"
                  />
                </div>

                <div className="field">
                  <label>Profile Photo Direct URL (Optional)</label>
                  <input
                    type="url"
                    value={form.profilePhoto}
                    onChange={(e) => change("profilePhoto", e.target.value)}
                    placeholder="e.g. https://example.com/photo.jpg"
                  />
                </div>

                <div className="field full">
                  <label>Bio / About Recruiter</label>
                  <textarea
                    rows={3}
                    value={form.bio}
                    onChange={(e) => change("bio", e.target.value)}
                    placeholder="Write a brief intro about your role and hiring goals..."
                  />
                </div>
              </div>
            </div>
          )}

          {/* Bottom Save Action Bar */}
          <div
            className="card"
            style={{
              padding: "16px 24px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: 12,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setActiveTab(activeTab === "company" ? "recruiter" : "company")}
              >
                {activeTab === "company" ? "Next: Recruiter Info →" : "← Back to Company Info"}
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setActiveTab("preview")}
              >
                👁️ Preview Profile
              </button>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              {message && <span style={{ color: "#16a34a", fontSize: 13, fontWeight: 500 }}>{message}</span>}
              <button
                type="submit"
                className="btn btn-primary"
                disabled={saving || logoUploading || photoUploading}
                style={{ minWidth: 150 }}
              >
                {saving ? "Saving Changes..." : "💾 Save Profile"}
              </button>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}