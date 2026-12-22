import { useEffect, useState } from "react";
import { applicationService } from "../../services/applicationService.js";

const emptyForm = () => ({ job: "", applicant: "", status: "pending" });

export default function ApplicationPage() {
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
      const res = await applicationService.getAll();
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
      job: idStr(r.job) || "",
      applicant: idStr(r.applicant) || "",
      status: r.status || "pending",
    });
    setShowForm(true);
  };

  const submit = async (e) => {
    e.preventDefault();
    const payload = {
      job: form.job || undefined,
      applicant: form.applicant || undefined,
      status: form.status,
    };
    try {
      if (editingId) await applicationService.update(editingId, payload);
      else await applicationService.create(payload);
      setShowForm(false); await load();
      flash(editingId ? "Application updated ✅" : "Application created ✅");
    } catch (e) { flash("Save failed: " + e.message); }
  };

  const remove = async (r) => {
    if (!confirm(`Delete application?`)) return;
    try { await applicationService.remove(r._id); await load(); flash("Application deleted ✅"); }
    catch (e) { flash("Delete failed: " + e.message); }
  };

  const statusChip = (s) => s === "accepted" ? "chip-green" : s === "rejected" ? "chip-red" : "chip-yellow";

  return (
    <div>
      <h2>📝 Applications</h2>

      <div className="toolbar">
        <div className="stats">Total: {rows.length} records</div>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          {toast && <span className="chip chip-green">{toast}</span>}
          <button className="btn btn-primary" onClick={openCreate}>+ Add Application</button>
        </div>
      </div>

      <div className="table-wrap">
        <table style={{ minWidth: 900 }}>
          <thead>
            <tr>
              <th>_id</th>
              <th>job</th>
              <th>applicant</th>
              <th>status</th>
              <th>createdAt</th>
              <th>updatedAt</th>
              <th style={{ position: "sticky", right: 0, background: "#f8fafc" }}>actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r._id}>
                <td className="small-text">{String(r._id).slice(-6)}</td>
                <td className="small-text">
                  <strong>{r.job?.title || ""}</strong>
                  <div className="small-text">{String(r.job?._id ?? r.job ?? "").slice(-6)}</div>
                </td>
                <td className="small-text">
                  <strong>{`${r.applicant?.firstName || ""} ${r.applicant?.lastName || ""}`.trim()}</strong>
                  <div className="small-text">{r.applicant?.email || String(r.applicant?._id ?? r.applicant ?? "").slice(-6)}</div>
                </td>
                <td><span className={"chip " + statusChip(r.status)}>{r.status}</span></td>
                <td className="small-text">{new Date(r.createdAt).toLocaleString()}</td>
                <td className="small-text">{new Date(r.updatedAt).toLocaleString()}</td>
                <td style={{ position: "sticky", right: 0, background: "#fff" }}>
                  <div className="actions">
                    <button className="btn btn-secondary btn-small" onClick={() => openEdit(r)}>Edit</button>
                    <button className="btn btn-danger btn-small" onClick={() => remove(r)}>Delete</button>
                  </div>
                </td>
              </tr>
            ))}
            {!loading && rows.length === 0 && (
              <tr><td colSpan="7"><div className="empty">No applications. Click "+ Add Application".</div></td></tr>
            )}
          </tbody>
        </table>
      </div>

      {showForm && (
        <div className="modal-backdrop" onClick={() => setShowForm(false)}>
          <form className="modal" onClick={(e) => e.stopPropagation()} onSubmit={submit}>
            <div className="modal-header">
              <h3>{editingId ? "Edit Application" : "Add New Application"}</h3>
              <button type="button" className="modal-close" onClick={() => setShowForm(false)}>×</button>
            </div>
            <div className="form-grid">
              <div className="field full"><label>_id</label><input value={editingId || "Generated on save"} readOnly /></div>
              <div className="field"><label>createdAt</label><input value="Managed by database" readOnly /></div>
              <div className="field"><label>updatedAt</label><input value="Managed by database" readOnly /></div>
              <div className="field full"><label>job * (ObjectId → Job)</label><input value={form.job} onChange={(e) => setForm({ ...form, job: e.target.value })} required /></div>
              <div className="field full"><label>applicant * (ObjectId → User with role=candidate)</label><input value={form.applicant} onChange={(e) => setForm({ ...form, applicant: e.target.value })} required /></div>
              <div className="field full">
                <label>status</label>
                <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                  <option value="pending">pending</option>
                  <option value="accepted">accepted</option>
                  <option value="rejected">rejected</option>
                </select>
              </div>
            </div>
            <div className="modal-actions">
              <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary">{editingId ? "Save Changes" : "Create Application"}</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
