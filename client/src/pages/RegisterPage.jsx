import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import BrandLogo from "../components/BrandLogo.jsx";

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    firstName: "", lastName: "", email: "", phoneNumber: "", experience: "", password: "", role: "candidate",
    profile: { bio: "", skills: "", companyName: "", designation: "", location: "" },
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});

  const setFieldError = (field, message) => {
    setFieldErrors((prev) => ({ ...prev, [field]: message }));
  };

  const clearFieldError = (field) => {
    setFieldErrors((prev) => {
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const validateForm = () => {
    const nextErrors = {};
    const firstName = form.firstName.trim();
    const lastName = form.lastName.trim();
    const email = form.email.trim();
    const phoneNumber = form.phoneNumber.trim();
    const password = form.password;
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const digitsOnly = phoneNumber.replace(/\D/g, "");

    if (!firstName) nextErrors.firstName = "First name is required.";
    if (!lastName) nextErrors.lastName = "Last name is required.";
    if (!email) nextErrors.email = "Email is required.";
    else if (!emailPattern.test(email)) nextErrors.email = "Please enter a valid email address.";
    if (!phoneNumber) nextErrors.phoneNumber = "Phone number is required.";
    else if (digitsOnly.length < 10) nextErrors.phoneNumber = "Phone number must contain at least 10 digits.";
    if (!password) nextErrors.password = "Password is required.";
    else if (password.length < 6) nextErrors.password = "Password must be at least 6 characters.";

    if (form.role === "recruiter") {
      if (!form.profile.companyName.trim()) nextErrors.companyName = "Company name is required.";
      if (!form.profile.designation.trim()) nextErrors.designation = "Job designation is required.";
      if (!form.profile.location.trim()) nextErrors.location = "Location is required.";
    }

    if (form.role === "candidate" && form.resume) {
      const allowedTypes = [
        "application/pdf",
        "application/msword",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      ];

      if (!allowedTypes.includes(form.resume.type)) nextErrors.resume = "Resume must be a PDF, DOC, or DOCX file.";
      else if (form.resume.size > 5 * 1024 * 1024) nextErrors.resume = "Resume must be smaller than 5 MB.";
    }

    setFieldErrors(nextErrors);
    return Object.keys(nextErrors).length === 0 ? "" : "Please correct the highlighted fields.";
  };

  const submit = async (event) => {
    event.preventDefault();
    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }
    setError(""); setLoading(true);
    const payload = new FormData();
    payload.append("firstName", form.firstName);
    payload.append("lastName", form.lastName);
    payload.append("email", form.email);
    payload.append("phoneNumber", form.phoneNumber);
    payload.append("experience", form.experience || "0");
    payload.append("password", form.password);
    payload.append("role", form.role);
    payload.append("profile", JSON.stringify({
      ...form.profile,
      skills: form.profile.skills.split(",").map((skill) => skill.trim()).filter(Boolean),
      companyName: form.profile.companyName || undefined,
    }));
    if (form.role === "candidate" && form.resume) payload.append("resume", form.resume);
    try { await register(payload); navigate("/check-email", { state: { email: form.email } }); }
    catch (err) { setError(err.message || "Could not create your account."); }
    finally { setLoading(false); }
  };

  return (
    <div className="auth-shell">
      <form className="auth-card card" onSubmit={submit}>
        <BrandLogo className="auth-logo" />
        <h2>Create your account</h2>
        <p className="subtitle">Join the portal as a candidate or recruiter.</p>
        {error && <div className="alert alert-error">{error}</div>}
        <div className="form-grid auth-grid">
          <div className="field">
            <label htmlFor="firstName">First name</label>
            <input id="firstName" value={form.firstName} onChange={(e) => { setForm({ ...form, firstName: e.target.value }); clearFieldError("firstName"); }} required />
            {fieldErrors.firstName && <div className="alert alert-error" style={{ marginTop: 6 }}>{fieldErrors.firstName}</div>}
          </div>
          <div className="field">
            <label htmlFor="lastName">Last name</label>
            <input id="lastName" value={form.lastName} onChange={(e) => { setForm({ ...form, lastName: e.target.value }); clearFieldError("lastName"); }} required />
            {fieldErrors.lastName && <div className="alert alert-error" style={{ marginTop: 6 }}>{fieldErrors.lastName}</div>}
          </div>
        </div>
        <div className="form-grid auth-grid">
          <div className="field">
            <label htmlFor="register-email">Email</label>
            <input id="register-email" type="email" value={form.email} onChange={(e) => { setForm({ ...form, email: e.target.value }); clearFieldError("email"); }} required />
            {fieldErrors.email && <div className="alert alert-error" style={{ marginTop: 6 }}>{fieldErrors.email}</div>}
          </div>
          <div className="field">
            <label htmlFor="phone">Phone</label>
            <input id="phone" type="tel" value={form.phoneNumber} onChange={(e) => { setForm({ ...form, phoneNumber: e.target.value }); clearFieldError("phoneNumber"); }} required />
            {fieldErrors.phoneNumber && <div className="alert alert-error" style={{ marginTop: 6 }}>{fieldErrors.phoneNumber}</div>}
          </div>
        </div>
        <div className="field"><label htmlFor="experience">Experience (years)</label><input id="experience" type="number" min="0" value={form.experience} onChange={(e) => setForm({ ...form, experience: e.target.value })} /></div>
        <div className="field">
          <label htmlFor="register-password">Password</label>
          <input id="register-password" type="password" minLength="6" value={form.password} onChange={(e) => { setForm({ ...form, password: e.target.value }); clearFieldError("password"); }} required />
          {fieldErrors.password && <div className="alert alert-error" style={{ marginTop: 6 }}>{fieldErrors.password}</div>}
        </div>
        <div className="role-choice"><label><input type="radio" name="role" checked={form.role === "candidate"} onChange={() => setForm({ ...form, role: "candidate" })} /> Candidate</label><label><input type="radio" name="role" checked={form.role === "recruiter"} onChange={() => setForm({ ...form, role: "recruiter" })} /> Recruiter</label></div>
        {form.role === "candidate" ? <>
          <div className="field"><label htmlFor="bio">Profile bio</label><textarea id="bio" value={form.profile.bio} onChange={(e) => setForm({ ...form, profile: { ...form.profile, bio: e.target.value } })} /></div>
          <div className="field"><label htmlFor="skills">Skills</label><input id="skills" placeholder="React, Node, MongoDB" value={form.profile.skills} onChange={(e) => setForm({ ...form, profile: { ...form.profile, skills: e.target.value } })} /></div>
          <div className="field">
            <label htmlFor="resume">Resume file</label>
            <input id="resume" type="file" accept=".pdf,.doc,.docx" onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                const validTypes = [
                  "application/pdf",
                  "application/msword",
                  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
                ];
                if (!validTypes.includes(file.type)) {
                  setFieldError("resume", "Resume must be a PDF, DOC, or DOCX file.");
                  setError("Resume must be a PDF, DOC, or DOCX file.");
                  e.target.value = "";
                  return;
                }
                if (file.size > 5 * 1024 * 1024) {
                  setFieldError("resume", "Resume must be smaller than 5 MB.");
                  setError("Resume must be smaller than 5 MB.");
                  e.target.value = "";
                  return;
                }
                setFieldError("resume", "");
                setError("");
              }
              setForm({ ...form, resume: e.target.files?.[0] || null });
            }} />
            {fieldErrors.resume && <div className="alert alert-error" style={{ marginTop: 6 }}>{fieldErrors.resume}</div>}
            <div className="hint">Optional · PDF, DOC, or DOCX · max 5 MB</div>
          </div>
        </> : <>
          <div className="field">
            <label htmlFor="designation">Job designation</label>
            <input id="designation" placeholder="Talent Acquisition Manager" value={form.profile.designation} onChange={(e) => { setForm({ ...form, profile: { ...form.profile, designation: e.target.value } }); clearFieldError("designation"); }} required />
            {fieldErrors.designation && <div className="alert alert-error" style={{ marginTop: 6 }}>{fieldErrors.designation}</div>}
          </div>
          <div className="field">
            <label htmlFor="location">Location</label>
            <input id="location" placeholder="Bengaluru, India" value={form.profile.location} onChange={(e) => { setForm({ ...form, profile: { ...form.profile, location: e.target.value } }); clearFieldError("location"); }} required />
            {fieldErrors.location && <div className="alert alert-error" style={{ marginTop: 6 }}>{fieldErrors.location}</div>}
          </div>
          <div className="field">
            <label htmlFor="companyName">Company name</label>
            <input id="companyName" placeholder="GlobalTech Pvt Ltd" value={form.profile.companyName} onChange={(e) => { setForm({ ...form, profile: { ...form.profile, companyName: e.target.value } }); clearFieldError("companyName"); }} required />
            {fieldErrors.companyName && <div className="alert alert-error" style={{ marginTop: 6 }}>{fieldErrors.companyName}</div>}
          </div>
        </>}
        <button className="btn btn-primary auth-submit" disabled={loading}>{loading ? "Creating..." : "Create account"}</button>
        <p className="auth-foot">Already registered? <Link to="/login">Sign in</Link></p>
      </form>
    </div>
  );
}