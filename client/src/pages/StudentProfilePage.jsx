import { useRef, useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import { authService } from "../services/authService.js";

export default function StudentProfilePage() {
  const { user, refreshMe } = useAuth();
  const photoInputRef = useRef(null);
  const [form, setForm] = useState({
    firstName: user?.firstName || "",
    lastName: user?.lastName || "",
    phoneNumber: user?.phoneNumber || "",
    experience: user?.experience ?? 0,
    bio: user?.profile?.bio || "",
    skills: (user?.profile?.skills || []).join(", "),
  });
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const [photoLoading, setPhotoLoading] = useState(false);

  const change = (key, value) => setForm((current) => ({ ...current, [key]: value }));

  const saveProfile = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");
    try {
      await authService.updateMyProfile({
        firstName: form.firstName,
        lastName: form.lastName,
        phoneNumber: form.phoneNumber,
        experience: form.experience,
        profile: {
          bio: form.bio,
          skills: form.skills.split(",").map((skill) => skill.trim()).filter(Boolean),
          profilePhoto: user?.profile?.profilePhoto || "",
        },
      });
      await refreshMe();
      setMessage("Profile updated successfully.");
    } catch (err) {
      setError(err.message || "Profile update failed.");
    } finally {
      setSaving(false);
    }
  };

  const uploadPhoto = async (file) => {
    if (!file) return;
    setPhotoLoading(true);
    setError("");
    setMessage("");
    try {
      await authService.uploadProfilePhoto(file);
      await refreshMe();
      setMessage("Profile photo updated.");
    } catch (err) {
      setError(err.message || "Profile photo upload failed.");
    } finally {
      setPhotoLoading(false);
    }
  };

  return (
    <div>
      <h2>My Profile</h2>
      <p className="subtitle">Manage your personal information and profile photo.</p>
      {error && <div className="alert alert-error">{error}</div>}
      {message && <div className="alert alert-success">{message}</div>}

      <div className="card profile-photo-panel">
        <div className="profile-photo-preview">
          {user?.profile?.profilePhoto ? (
            <img src={user.profile.profilePhoto} alt="Current profile" />
          ) : (
            <span>{`${user?.firstName?.[0] || ""}${user?.lastName?.[0] || ""}`.toUpperCase() || "U"}</span>
          )}
        </div>
        <div>
          <h3>Profile photo</h3>
          <p className="small-text">JPG, PNG, or WEBP up to 2 MB.</p>
          <input
            ref={photoInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            hidden
            onChange={(event) => uploadPhoto(event.target.files?.[0])}
          />
          <button type="button" className="btn btn-secondary" onClick={() => photoInputRef.current?.click()} disabled={photoLoading}>
            {photoLoading ? "Uploading..." : "Choose photo"}
          </button>
        </div>
      </div>

      <form className="card form-grid" onSubmit={saveProfile}>
        <h3 className="full">Personal details</h3>
        <div className="field"><label>First name</label><input value={form.firstName} onChange={(event) => change("firstName", event.target.value)} required /></div>
        <div className="field"><label>Last name</label><input value={form.lastName} onChange={(event) => change("lastName", event.target.value)} required /></div>
        <div className="field"><label>Phone number</label><input type="tel" value={form.phoneNumber} onChange={(event) => change("phoneNumber", event.target.value)} required /></div>
        <div className="field"><label>Experience (years)</label><input type="number" min="0" value={form.experience} onChange={(event) => change("experience", event.target.value)} /></div>
        <div className="field full"><label>Bio</label><textarea value={form.bio} onChange={(event) => change("bio", event.target.value)} /></div>
        <div className="field full"><label>Skills (comma-separated)</label><input value={form.skills} onChange={(event) => change("skills", event.target.value)} /></div>
        <div className="full"><button type="submit" className="btn btn-primary" disabled={saving}>{saving ? "Saving..." : "Save Profile"}</button></div>
      </form>
    </div>
  );
}
