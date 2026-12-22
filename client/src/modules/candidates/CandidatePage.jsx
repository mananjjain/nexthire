import { useEffect, useState } from "react";
import { candidateService } from "../../services/candidateService.js";

const emptyForm = () => ({
  firstName: "", lastName: "", email: "", phone: "", userId: "",
  skills: "", experience: 0, education: "", resume: "", resumeOriginalName: "",
  applications: "", savedJobs: "", status: "active", profilePhoto: "",
});

export default function CandidatePage() {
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
      const res = await candidateService.getAll();
      setRows(Array.isArray(res) ? res : res.data || []);
    } catch (e) { flash("Load failed: " + e.message); }
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const openCreate = () => { setEditingId(null); setForm(emptyForm()); setShowForm(true); };
  const openEdit = (r) => {
    setEditingId(r._id);
    const idStr = (x) => (x && typeof x === "object") ? x._id : x;
    setForm({
      firstName: r.firstName || "", lastName: r.lastName || "", email: r.email || "", phone: r.phone || "",
      userId: idStr(r.userId) || "",
      skills: (r.skills || []).join(", "), experience: r.experience ?? 0, education: r.education || "",
      resume: r.resume || "", resumeOriginalName: r.resumeOriginalName || "",
      applications: (r.applications || []).map(idStr).join(", "),
      savedJobs: (r.savedJobs || []).map(idStr).join(", "),
      status: r.status || "active", profilePhoto: r.profilePhoto ?? "",
    });
    setShowForm(true);
  };

  const submit = async (e) => {
    e.preventDefault();
    const payload = {
      firstName: form.firstName, lastName: form.lastName, email: form.email,
      phone: String(form.phone).length ? Number(form.phone) : undefined,
      userId: form.userId || undefined,
      skills: form.skills.split(",").map((s) => s.trim()).filter(Boolean),
      experience: Number(form.experience), education: form.education,
      resume: form.resume, resumeOriginalName: form.resumeOriginalName,
      applications: form.applications.split(",").map((s) => s.trim()).filter(Boolean),
      savedJobs: form.savedJobs.split(",").map((s) => s.trim()).filter(Boolean),
      status: form.status, profilePhoto: form.profilePhoto,
    };
    try {
      if (editingId) await candidateService.update(editingId, payload);
      else await candidateService.create(payload);
      setShowForm(false); await load();
      flash(editingId ? "Candidate updated ✅" : "Candidate created ✅");
    } catch (e) { flash("Save failed: " + e.message); }
  };

  const remove = async (r) => {
    if (!confirm(`Delete candidate "${r.firstName} ${r.lastName}"?`)) return;
    try { await candidateService.remove(r._id); await load(); flash("Candidate deleted ✅"); }
    catch (e) { flash("Delete failed: " + e.message); }
  };

  const statusChip = (s) => s === "hired" ? "chip-green" : s === "pending" ? "chip-yellow" : "";

  return (
    <div>
      <h2>🎓 Candidates</h2>

      <div className="toolbar">
        <div className="stats">Total: {rows.length} records</div>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          {toast && <span className="chip chip-green">{toast}</span>}
          <button className="btn btn-primary" onClick={openCreate}>+ Add Candidate</button>
        </div>
      </div>

      <div className="table-wrap">
        <table style={{ minWidth: 1500 }}>
          <thead>
            <tr>
              <th>_id</th>
              <th>firstName</th>
              <th>lastName</th>
              <th>email</th>
              <th>phone</th>
              <th>userId</th>
              <th>skills</th>
              <th>experience</th>
              <th>education</th>
              <th>resume</th>
              <th>resumeOriginalName</th>
              <th>applications</th>
              <th>savedJobs</th>
              <th>status</th>
              <th>profilePhoto</th>
              <th>createdAt</th>
              <th>updatedAt</th>
              <th style={{ position: "sticky", right: 0, background: "#f8fafc" }}>actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r._id}>
                <td className="small-text">{String(r._id).slice(-6)}</td>
                <td><strong>{r.firstName}</strong></td>
                <td>{r.lastName}</td>
                <td>{r.email}</td>
                <td>{r.phone}</td>
                <td className="small-text">
                  {r.userId ? `${r.userId.firstName || ""} ${r.userId.lastName || ""}`.trim() : String(r.userId?._id ?? r.userId ?? "").slice(-6)}
                </td>
                <td>{(r.skills || []).map((s) => <span className="chip" key={s}>{s}</span>)}</td>
                <td>{r.experience} yr</td>
                <td>{r.education || "—"}</td>
                <td className="small-text">{(r.resume || "").slice(0, 24) || "—"}</td>
                <td className="small-text">{r.resumeOriginalName || "—"}</td>
                <td><span className="chip">{(r.applications || []).length}</span></td>
                <td><span className="chip chip-gray">{(r.savedJobs || []).length}</span></td>
                <td><span className={"chip " + statusChip(r.status)}>{r.status}</span></td>
                <td className="small-text">{r.profilePhoto ? "✅ set" : "—"}</td>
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
              <tr><td colSpan="18"><div className="empty">No candidates. Click "+ Add Candidate".</div></td></tr>
            )}
          </tbody>
        </table>
      </div>

      {showForm && (
        <div className="modal-backdrop" onClick={() => setShowForm(false)}>
          <form className="modal" onClick={(e) => e.stopPropagation()} onSubmit={submit}>
            <div className="modal-header">
              <h3>{editingId ? "Edit Candidate" : "Add New Candidate"}</h3>
              <button type="button" className="modal-close" onClick={() => setShowForm(false)}>×</button>
            </div>
            <div className="form-grid">
              <div className="field full"><label>_id</label><input value={editingId || "Generated on save"} readOnly /></div>
              <div className="field"><label>createdAt</label><input value="Managed by database" readOnly /></div>
              <div className="field"><label>updatedAt</label><input value="Managed by database" readOnly /></div>
              <div className="field"><label>firstName *</label><input value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} required /></div>
              <div className="field"><label>lastName *</label><input value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} required /></div>
              <div className="field"><label>email *</label><input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></div>
              <div className="field"><label>phone *</label><input type="number" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required /></div>
              <div className="field full"><label>userId * (ObjectId reference → User)</label><input value={form.userId} onChange={(e) => setForm({ ...form, userId: e.target.value })} placeholder="e.g. 6a98522761f3..." /></div>
              <div className="field full"><label>skills (comma-separated)</label><input value={form.skills} onChange={(e) => setForm({ ...form, skills: e.target.value })} placeholder="React, Node, MongoDB" /></div>
              <div className="field"><label>experience (years)</label><input type="number" value={form.experience} onChange={(e) => setForm({ ...form, experience: e.target.value })} /></div>
              <div className="field">
                <label>status</label>
                <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                  <option value="active">active</option>
                  <option value="hired">hired</option>
                  <option value="pending">pending</option>
                </select>
              </div>
              <div className="field full"><label>education</label><input value={form.education} onChange={(e) => setForm({ ...form, education: e.target.value })} placeholder="B.Tech Computer Science" /></div>
              <div className="field full"><label>resume (URL)</label><input value={form.resume} onChange={(e) => setForm({ ...form, resume: e.target.value })} /></div>
              <div className="field full"><label>resumeOriginalName</label><input value={form.resumeOriginalName} onChange={(e) => setForm({ ...form, resumeOriginalName: e.target.value })} /></div>
              <div className="field full"><label>applications (ObjectIds, comma-separated)</label><input value={form.applications} onChange={(e) => setForm({ ...form, applications: e.target.value })} /></div>
              <div className="field full"><label>savedJobs (ObjectIds, comma-separated)</label><input value={form.savedJobs} onChange={(e) => setForm({ ...form, savedJobs: e.target.value })} /></div>
              <div className="field full"><label>profilePhoto (URL)</label><input value={form.profilePhoto} onChange={(e) => setForm({ ...form, profilePhoto: e.target.value })} /></div>
            </div>
            <div className="modal-actions">
              <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary">{editingId ? "Save Changes" : "Create Candidate"}</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
