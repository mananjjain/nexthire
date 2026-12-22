import { useEffect, useState } from "react";
import { userService } from "../../services/userService.js";

const emptyForm = () => ({
  firstName: "", lastName: "", email: "", phoneNumber: "", experience: 0, password: "Test@123", role: "candidate",
  profile: { bio: "", skills: "", resume: "", resumeOriginalName: "", company: "", profilePhoto: "" },
  applications: "",
});

export default function UserPage() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm());
  const [toast, setToast] = useState("");

  const flash = (m) => { setToast(m); setTimeout(() => setToast(""), 2500); };

  const load = async () => {
    setLoading(true);
    try {
      const res = await userService.getAll();
      setRows(Array.isArray(res) ? res : res.data || []);
    } catch (e) { flash("Load failed: " + e.message); }
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const openCreate = () => { setEditingId(null); setForm(emptyForm()); setShowForm(true); };
  const openEdit = async (r) => {
    setEditingId(r._id);
    setForm({
      firstName: r.firstName || "", lastName: r.lastName || "", email: r.email || "", phoneNumber: r.phoneNumber || "", experience: r.experience ?? 0, password: "", role: r.role || "candidate",
      profile: {
        bio: r.profile?.bio || "",
        skills: (r.profile?.skills || []).join(", "),
        resume: r.profile?.resume || "",
        resumeOriginalName: r.profile?.resumeOriginalName || "",
        company: typeof r.profile?.company === "object" ? r.profile.company?._id ?? "" : r.profile?.company || "",
        profilePhoto: r.profile?.profilePhoto ?? "",
      },
      applications: (r.applications || []).map((a) => typeof a === "object" ? a._id : a).join(", "),
    });
    setShowForm(true);
  };

  const submit = async (e) => {
    e.preventDefault();
    const payload = {
      firstName: form.firstName,
      lastName: form.lastName,
      email: form.email,
      phoneNumber: String(form.phoneNumber).length ? Number(form.phoneNumber) : undefined,
      experience: Number(form.experience),
      role: form.role,
      profile: {
        bio: form.profile.bio,
        skills: form.profile.skills.split(",").map((s) => s.trim()).filter(Boolean),
        resume: form.profile.resume,
        resumeOriginalName: form.profile.resumeOriginalName,
        company: form.profile.company || undefined,
        profilePhoto: form.profile.profilePhoto,
      },
      applications: form.applications.split(",").map((s) => s.trim()).filter(Boolean),
    };
    if (editingId) {
      if (!form.password) delete payload.password;
      else payload.password = form.password;
    } else {
      payload.password = form.password || "Test@123";
    }
    try {
      if (editingId) await userService.update(editingId, payload);
      else await userService.create(payload);
      setShowForm(false);
      await load();
      flash(editingId ? "User updated ✅" : "User created ✅");
    } catch (e) { flash("Save failed: " + e.message); }
  };

  const remove = async (r) => {
    if (!confirm(`Delete user "${r.firstName} ${r.lastName}" (${r.email})?`)) return;
    try { await userService.remove(r._id); await load(); flash("User deleted ✅"); }
    catch (e) { flash("Delete failed: " + e.message); }
  };

  const field = (label, onChange, v, type = "text", extra = "") => (
    <div className={"field " + extra}>
      <label>{label}</label>
      {type === "textarea"
        ? <textarea value={v} onChange={(e) => onChange(e.target.value)} />
        : <input type={type} value={v} onChange={(e) => onChange(e.target.value)} />}
    </div>
  );

  const setProfile = (k, v) => setForm({ ...form, profile: { ...form.profile, [k]: v } });

  return (
    <div>
      <h2>👤 Users</h2>

      <div className="toolbar">
        <div className="stats">Total: {rows.length} records</div>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          {toast && <span className="chip chip-green">{toast}</span>}
          <button className="btn btn-primary" onClick={openCreate}>+ Add User</button>
        </div>
      </div>

      <div className="table-wrap">
        <table style={{ minWidth: 1400 }}>
          <thead>
            <tr>
              <th>_id</th>
              <th>firstName</th>
              <th>lastName</th>
              <th>email</th>
              <th>phoneNumber</th>
              <th>experience</th>
              <th>role</th>
              <th>password</th>
              <th>profile.bio</th>
              <th>profile.skills</th>
              <th>profile.resume</th>
              <th>profile.resumeOriginalName</th>
              <th>profile.company</th>
              <th>profile.profilePhoto</th>
              <th>applications</th>
              <th>createdAt</th>
              <th>updatedAt</th>
              <th style={{ position: "sticky", right: 0, background: "#f8fafc" }}>actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r._id}>
                <td className="small-text">{String(r._id).slice(-6)}</td>
                <td><strong>{r.firstName || "—"}</strong></td>
                <td>{r.lastName || "—"}</td>
                <td>{r.email}</td>
                <td>{r.phoneNumber}</td>
                <td>{r.experience ?? 0} yrs</td>
                <td><span className={"chip " + (r.role === "recruiter" ? "chip-yellow" : "chip")}>{r.role}</span></td>
                <td className="small-text">•••••••</td>
                <td className="small-text">{(r.profile?.bio || "").slice(0, 40)}{r.profile?.bio?.length > 40 && "…"}</td>
                <td>{(r.profile?.skills || []).map((s) => <span className="chip" key={s}>{s}</span>)}</td>
                <td className="small-text">{(r.profile?.resume || "").slice(0, 24) || "—"}</td>
                <td className="small-text">{r.profile?.resumeOriginalName || "—"}</td>
                <td className="small-text">{typeof r.profile?.company === "object" ? r.profile?.company?.name : r.profile?.company?.slice(-6) || "—"}</td>
                <td className="small-text">{r.profile?.profilePhoto ? "✅ set" : "—"}</td>
                <td><span className="chip">{(r.applications || []).length}</span></td>
                <td className="small-text">{new Date(r.createdAt).toLocaleDateString()}</td>
                <td className="small-text">{new Date(r.updatedAt).toLocaleDateString()}</td>
                <td style={{ position: "sticky", right: 0, background: "#fff" }}>
                  <div className="actions">
                    <button className="btn btn-secondary btn-small" onClick={() => openEdit(r)}>Edit</button>
                    <button className="btn btn-danger btn-small" onClick={() => remove(r)}>Delete</button>
                  </div>
                </td>
              </tr>
            ))}
            {!loading && rows.length === 0 && (
              <tr><td colSpan="17"><div className="empty">No users. Click "+ Add User".</div></td></tr>
            )}
          </tbody>
        </table>
      </div>

      {showForm && (
        <div className="modal-backdrop" onClick={() => setShowForm(false)}>
          <form className="modal" onClick={(e) => e.stopPropagation()} onSubmit={submit}>
            <div className="modal-header">
              <h3>{editingId ? "Edit User" : "Add New User"}</h3>
              <button type="button" className="modal-close" onClick={() => setShowForm(false)}>×</button>
            </div>

            <div className="form-grid">
              <div className="field full"><label>_id</label><input value={editingId || "Generated on save"} readOnly /></div>
              <div className="field"><label>createdAt</label><input value="Managed by database" readOnly /></div>
              <div className="field"><label>updatedAt</label><input value="Managed by database" readOnly /></div>
              {field("firstName *", (v) => setForm({ ...form, firstName: v }), form.firstName)}
              {field("lastName *", (v) => setForm({ ...form, lastName: v }), form.lastName)}
              {field("email *", (v) => setForm({ ...form, email: v }), form.email, "email")}
              {field("phoneNumber *", (v) => setForm({ ...form, phoneNumber: v }), form.phoneNumber, "number")}
              {field("experience (years)", (v) => setForm({ ...form, experience: v }), form.experience, "number")}
              <div className="field">
                <label>role *</label>
                <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                  <option value="candidate">candidate</option>
                  <option value="recruiter">recruiter</option>
                  <option value="admin">admin</option>
                </select>
              </div>
              <div className="field">
                <label>password {editingId ? "(blank to keep)" : "*"}</label>
                <input type="text" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
                {!editingId && <div className="hint">Default: Test@123</div>}
              </div>
              <div className="field full">
                <label>profile.bio</label>
                <textarea value={form.profile.bio} onChange={(e) => setProfile("bio", e.target.value)} />
              </div>
              <div className="field full">
                <label>profile.skills (comma-separated)</label>
                <input value={form.profile.skills} onChange={(e) => setProfile("skills", e.target.value)} placeholder="e.g. Java, SQL, Figma" />
              </div>
              {field("profile.resume (URL)", (v) => setProfile("resume", v), form.profile.resume, "text", "full")}
              {field("profile.resumeOriginalName", (v) => setProfile("resumeOriginalName", v), form.profile.resumeOriginalName, "text", "full")}
              {field("profile.company (ObjectId)", (v) => setProfile("company", v), form.profile.company)}
              {field("profile.profilePhoto (URL)", (v) => setProfile("profilePhoto", v), form.profile.profilePhoto)}
              {field("applications (ObjectIds, comma-separated)", (v) => setForm({ ...form, applications: v }), form.applications, "text", "full")}
            </div>

            <div className="modal-actions">
              <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary">{editingId ? "Save Changes" : "Create User"}</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
