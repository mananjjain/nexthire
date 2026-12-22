import { useEffect, useState } from "react";
import { companyService } from "../../services/companyService.js";

const emptyForm = () => ({ name: "", description: "", website: "", location: "", logo: "", userId: "" });

export default function CompanyPage() {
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
      const res = await companyService.getAll();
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
      name: r.name || "", description: r.description || "", website: r.website || "",
      location: r.location || "", logo: r.logo || "", userId: idStr(r.userId) || "",
    });
    setShowForm(true);
  };

  const submit = async (e) => {
    e.preventDefault();
    const payload = { ...form, userId: form.userId || undefined };
    try {
      if (editingId) await companyService.update(editingId, payload);
      else await companyService.create(payload);
      setShowForm(false); await load();
      flash(editingId ? "Company updated ✅" : "Company created ✅");
    } catch (e) { flash("Save failed: " + e.message); }
  };

  const remove = async (r) => {
    if (!confirm(`Delete company "${r.name}"?`)) return;
    try { await companyService.remove(r._id); await load(); flash("Company deleted ✅"); }
    catch (e) { flash("Delete failed: " + e.message); }
  };

  return (
    <div>
      <h2>🏢 Companies</h2>

      <div className="toolbar">
        <div className="stats">Total: {rows.length} records</div>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          {toast && <span className="chip chip-green">{toast}</span>}
          <button className="btn btn-primary" onClick={openCreate}>+ Add Company</button>
        </div>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>_id</th>
              <th>name</th>
              <th>description</th>
              <th>website</th>
              <th>location</th>
              <th>logo</th>
              <th>userId</th>
              <th>createdAt</th>
              <th>updatedAt</th>
              <th style={{ position: "sticky", right: 0, background: "#f8fafc" }}>actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r._id}>
                <td className="small-text">{String(r._id).slice(-6)}</td>
                <td><strong>{r.name}</strong></td>
                <td className="small-text">{(r.description || "").slice(0, 60)}{r.description?.length > 60 && "…"}</td>
                <td className="small-text">{r.website || "—"}</td>
                <td>{r.location || "—"}</td>
                <td className="small-text">{r.logo ? "✅ set" : "—"}</td>
                <td className="small-text">{r.userId ? `${r.userId.firstName || ""} ${r.userId.lastName || ""}`.trim() : String(r.userId?._id ?? r.userId ?? "").slice(-6)}</td>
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
              <tr><td colSpan="10"><div className="empty">No companies. Click "+ Add Company".</div></td></tr>
            )}
          </tbody>
        </table>
      </div>

      {showForm && (
        <div className="modal-backdrop" onClick={() => setShowForm(false)}>
          <form className="modal" onClick={(e) => e.stopPropagation()} onSubmit={submit}>
            <div className="modal-header">
              <h3>{editingId ? "Edit Company" : "Add New Company"}</h3>
              <button type="button" className="modal-close" onClick={() => setShowForm(false)}>×</button>
            </div>
            <div className="form-grid">
              <div className="field full"><label>_id</label><input value={editingId || "Generated on save"} readOnly /></div>
              <div className="field"><label>createdAt</label><input value="Managed by database" readOnly /></div>
              <div className="field"><label>updatedAt</label><input value="Managed by database" readOnly /></div>
              <div className="field full"><label>name * (unique)</label><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></div>
              <div className="field full"><label>description</label><textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
              <div className="field"><label>website</label><input value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} placeholder="https://..." /></div>
              <div className="field"><label>location</label><input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} /></div>
              <div className="field full"><label>logo (URL)</label><input value={form.logo} onChange={(e) => setForm({ ...form, logo: e.target.value })} /></div>
              <div className="field full"><label>userId * (ObjectId → recruiter User)</label><input value={form.userId} onChange={(e) => setForm({ ...form, userId: e.target.value })} /></div>
            </div>
            <div className="modal-actions">
              <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary">{editingId ? "Save Changes" : "Create Company"}</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
