import { useEffect, useState } from "react";
import { jobService } from "../../services/jobService.js";

const emptyForm = () => ({
  title: "", description: "", requirements: "", salary: 0, experienceLevel: 0,
  location: "", jobType: "Full-time", position: 1, company: "", created_by: "", applications: "",
});

export default function JobPage() {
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
      const res = await jobService.getAll();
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
      title: r.title || "", description: r.description || "",
      requirements: (r.requirements || []).join(", "),
      salary: r.salary ?? 0, experienceLevel: r.experienceLevel ?? 0,
      location: r.location || "", jobType: r.jobType || "Full-time", position: r.position ?? 1,
      company: idStr(r.company) || "",
      created_by: idStr(r.created_by) || "",
      applications: (r.applications || []).map(idStr).join(", "),
    });
    setShowForm(true);
  };

  const submit = async (e) => {
    e.preventDefault();
    const payload = {
      title: form.title, description: form.description,
      requirements: form.requirements.split(",").map((s) => s.trim()).filter(Boolean),
      salary: Number(form.salary), experienceLevel: Number(form.experienceLevel),
      location: form.location, jobType: form.jobType, position: Number(form.position),
      company: form.company || undefined, created_by: form.created_by || undefined,
      applications: form.applications.split(",").map((s) => s.trim()).filter(Boolean),
    };
    try {
      if (editingId) await jobService.update(editingId, payload);
      else await jobService.create(payload);
      setShowForm(false); await load();
      flash(editingId ? "Job updated ✅" : "Job created ✅");
    } catch (e) { flash("Save failed: " + e.message); }
  };

  const remove = async (r) => {
    if (!confirm(`Delete job "${r.title}"?`)) return;
    try { await jobService.remove(r._id); await load(); flash("Job deleted ✅"); }
    catch (e) { flash("Delete failed: " + e.message); }
  };

  const formatSalary = (n) => {
    if (!n) return "—";
    if (n < 100000) return "₹" + n.toLocaleString() + "/mo";
    return "₹" + (n / 100000).toFixed(2) + " LPA";
  };

  return (
    <div>
      <h2>📌 Jobs</h2>

      <div className="toolbar">
        <div className="stats">Total: {rows.length} records</div>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          {toast && <span className="chip chip-green">{toast}</span>}
          <button className="btn btn-primary" onClick={openCreate}>+ Add Job</button>
        </div>
      </div>

      <div className="table-wrap">
        <table style={{ minWidth: 1400 }}>
          <thead>
            <tr>
              <th>_id</th>
              <th>title</th>
              <th>description</th>
              <th>requirements</th>
              <th>salary</th>
              <th>experienceLevel</th>
              <th>location</th>
              <th>jobType</th>
              <th>position</th>
              <th>company</th>
              <th>created_by</th>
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
                <td><strong>{r.title}</strong></td>
                <td className="small-text">{(r.description || "").slice(0, 50)}{r.description?.length > 50 && "…"}</td>
                <td>{(r.requirements || []).slice(0, 3).map((s, i) => <span className="chip chip-gray" key={i}>{s.slice(0, 18)}</span>)}</td>
                <td><strong>{formatSalary(r.salary)}</strong></td>
                <td>{r.experienceLevel}+ yrs</td>
                <td>{r.location}</td>
                <td><span className="chip chip-yellow">{r.jobType}</span></td>
                <td>{r.position} open</td>
                <td className="small-text">{r.company?.name || String(r.company?._id ?? r.company ?? "").slice(-6)}</td>
                <td className="small-text">{r.created_by ? `${r.created_by.firstName || ""} ${r.created_by.lastName || ""}`.trim() : String(r.created_by?._id ?? r.created_by ?? "").slice(-6)}</td>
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
              <tr><td colSpan="15"><div className="empty">No jobs. Click "+ Add Job".</div></td></tr>
            )}
          </tbody>
        </table>
      </div>

      {showForm && (
        <div className="modal-backdrop" onClick={() => setShowForm(false)}>
          <form className="modal" onClick={(e) => e.stopPropagation()} onSubmit={submit}>
            <div className="modal-header">
              <h3>{editingId ? "Edit Job" : "Add New Job"}</h3>
              <button type="button" className="modal-close" onClick={() => setShowForm(false)}>×</button>
            </div>
            <div className="form-grid">
              <div className="field full"><label>_id</label><input value={editingId || "Generated on save"} readOnly /></div>
              <div className="field"><label>createdAt</label><input value="Managed by database" readOnly /></div>
              <div className="field"><label>updatedAt</label><input value="Managed by database" readOnly /></div>
              <div className="field full"><label>title *</label><input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required /></div>
              <div className="field full"><label>description *</label><textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required /></div>
              <div className="field full"><label>requirements (comma-separated)</label><input value={form.requirements} onChange={(e) => setForm({ ...form, requirements: e.target.value })} placeholder="3+ yrs Go, PostgreSQL, Redis" /></div>
              <div className="field"><label>salary * (number)</label><input type="number" value={form.salary} onChange={(e) => setForm({ ...form, salary: e.target.value })} required /></div>
              <div className="field"><label>experienceLevel * (0-5)</label><input type="number" min="0" max="20" value={form.experienceLevel} onChange={(e) => setForm({ ...form, experienceLevel: e.target.value })} required /></div>
              <div className="field"><label>location *</label><input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} required /></div>
              <div className="field"><label>jobType *</label>
                <select value={form.jobType} onChange={(e) => setForm({ ...form, jobType: e.target.value })}>
                  <option value="Full-time">Full-time</option>
                  <option value="Part-time">Part-time</option>
                  <option value="Internship">Internship</option>
                  <option value="Contract">Contract</option>
                  <option value="Remote">Remote</option>
                </select>
              </div>
              <div className="field"><label>position * (vacancies)</label><input type="number" min="1" value={form.position} onChange={(e) => setForm({ ...form, position: e.target.value })} required /></div>
              <div className="field full"><label>company * (ObjectId → Company)</label><input value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} required /></div>
              <div className="field full"><label>created_by * (ObjectId → recruiter User)</label><input value={form.created_by} onChange={(e) => setForm({ ...form, created_by: e.target.value })} required /></div>
              <div className="field full"><label>applications (ObjectIds, comma-separated)</label><input value={form.applications} onChange={(e) => setForm({ ...form, applications: e.target.value })} /></div>
            </div>
            <div className="modal-actions">
              <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary">{editingId ? "Save Changes" : "Create Job"}</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
