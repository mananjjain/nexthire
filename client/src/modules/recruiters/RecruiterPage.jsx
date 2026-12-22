import { useEffect, useState } from "react";
import { recruiterService } from "../../services/recruiterService.js";

const emptyForm = () => ({
  firstName: "", lastName: "", email: "", phone: "", userId: "",
  company: "", postedJobs: "", location: "", designation: "",
});

export default function RecruiterPage() {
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
      const res = await recruiterService.getAll();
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
      company: idStr(r.company) || "",
      postedJobs: (r.postedJobs || []).map(idStr).join(", "),
      location: r.location || "", designation: r.designation || "",
    });
    setShowForm(true);
  };

  const submit = async (e) => {
    e.preventDefault();
    const payload = {
      firstName: form.firstName, lastName: form.lastName, email: form.email,
      phone: String(form.phone).length ? Number(form.phone) : undefined,
      userId: form.userId || undefined, company: form.company || undefined,
      postedJobs: form.postedJobs.split(",").map((s) => s.trim()).filter(Boolean),
      location: form.location, designation: form.designation,
    };
    try {
      if (editingId) await recruiterService.update(editingId, payload);
      else await recruiterService.create(payload);
      setShowForm(false); await load();
      flash(editingId ? "Recruiter updated ✅" : "Recruiter created ✅");
    } catch (e) { flash("Save failed: " + e.message); }
  };

  const remove = async (r) => {
    if (!confirm(`Delete recruiter "${r.firstName} ${r.lastName}"?`)) return;
    try { await recruiterService.remove(r._id); await load(); flash("Recruiter deleted ✅"); }
    catch (e) { flash("Delete failed: " + e.message); }
  };

  return (
    <div>
      <h2>💼 Recruiters</h2>

      <div className="toolbar">
        <div className="stats">Total: {rows.length} records</div>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          {toast && <span className="chip chip-green">{toast}</span>}
          <button className="btn btn-primary" onClick={openCreate}>+ Add Recruiter</button>
        </div>
      </div>

      <div className="table-wrap">
        <table style={{ minWidth: 1200 }}>
          <thead>
            <tr>
              <th>_id</th>
              <th>firstName</th>
              <th>lastName</th>
              <th>email</th>
              <th>phone</th>
              <th>userId</th>
              <th>company</th>
              <th>postedJobs</th>
              <th>location</th>
              <th>designation</th>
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
                <td className="small-text">{r.userId ? `${r.userId.firstName || ""} ${r.userId.lastName || ""}`.trim() : String(r.userId?._id ?? r.userId ?? "").slice(-6)}</td>
                <td className="small-text">{r.company?.name || String(r.company?._id ?? r.company ?? "").slice(-6)}</td>
                <td>{(r.postedJobs || []).map((j, i) => <span className="chip" key={i}>{j?.title || String(j?._id ?? j).slice(-6)}</span>)}</td>
                <td>{r.location || "—"}</td>
                <td>{r.designation || "—"}</td>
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
              <tr><td colSpan="13"><div className="empty">No recruiters. Click "+ Add Recruiter".</div></td></tr>
            )}
          </tbody>
        </table>
      </div>

      {showForm && (
        <div className="modal-backdrop" onClick={() => setShowForm(false)}>
          <form className="modal" onClick={(e) => e.stopPropagation()} onSubmit={submit}>
            <div className="modal-header">
              <h3>{editingId ? "Edit Recruiter" : "Add New Recruiter"}</h3>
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
              <div className="field full"><label>userId * (ObjectId → User with role=recruiter)</label><input value={form.userId} onChange={(e) => setForm({ ...form, userId: e.target.value })} /></div>
              <div className="field full"><label>company * (ObjectId → Company)</label><input value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} /></div>
              <div className="field full"><label>postedJobs (ObjectIds, comma-separated → Job)</label><input value={form.postedJobs} onChange={(e) => setForm({ ...form, postedJobs: e.target.value })} /></div>
              <div className="field"><label>location</label><input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} /></div>
              <div className="field"><label>designation</label><input value={form.designation} onChange={(e) => setForm({ ...form, designation: e.target.value })} /></div>
            </div>
            <div className="modal-actions">
              <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary">{editingId ? "Save Changes" : "Create Recruiter"}</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
