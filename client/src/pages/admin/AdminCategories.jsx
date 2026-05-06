import { useState, useEffect } from 'react';
import { PlusCircle, Edit3, Trash2, X, Check } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../utils/api';
import './AdminDashboard.css';
import './AdminDestinations.css';

const emptyCategory = { name: '', description: '', icon: '✈️', color: '#C1502E' };

export default function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyCategory);
  const [saving, setSaving] = useState(false);

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/categories');
      setCategories(data.categories);
    } catch {
      toast.error('Failed to load categories');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchCategories(); }, []);

  const openNew = () => { setEditing(null); setForm(emptyCategory); setModalOpen(true); };
  const openEdit = (cat) => {
    setEditing(cat);
    setForm({ name: cat.name, description: cat.description || '', icon: cat.icon || '✈️', color: cat.color || '#C1502E' });
    setModalOpen(true);
  };

  const handleSave = async () => {
    if (!form.name.trim()) return toast.error('Name is required');
    setSaving(true);
    try {
      if (editing) {
        await api.put(`/categories/${editing._id}`, form);
        toast.success('Category updated');
      } else {
        await api.post('/categories', form);
        toast.success('Category created');
      }
      setModalOpen(false);
      fetchCategories();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete category "${name}"?`)) return;
    try {
      await api.delete(`/categories/${id}`);
      toast.success('Deleted');
      fetchCategories();
    } catch {
      toast.error('Failed to delete');
    }
  };

  return (
    <div className="admin-page">
      <div className="admin-page__header">
        <div>
          <h1>Categories</h1>
          <p>Organise posts into categories.</p>
        </div>
        <button className="admin-btn admin-btn--primary" onClick={openNew}>
          <PlusCircle size={16} /> New Category
        </button>
      </div>

      <div className="dash-panel" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 14, overflow: 'hidden' }}>
        <table className="dash-table">
          <thead>
            <tr>
              <th>Icon</th>
              <th>Name</th>
              <th>Description</th>
              <th>Posts</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              [...Array(5)].map((_, i) => (
                <tr key={i}>
                  {[...Array(5)].map((_, j) => (
                    <td key={j}><div className="skeleton" style={{ height: 14, borderRadius: 4 }} /></td>
                  ))}
                </tr>
              ))
            ) : categories.length === 0 ? (
              <tr><td colSpan={5} style={{ textAlign: 'center', padding: 40, color: 'rgba(255,255,255,0.3)' }}>No categories yet.</td></tr>
            ) : categories.map((cat) => (
              <tr key={cat._id}>
                <td>
                  <span
                    style={{
                      display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                      width: 32, height: 32, borderRadius: 8,
                      background: `${cat.color}22`, fontSize: '1.1rem'
                    }}
                  >
                    {cat.icon}
                  </span>
                </td>
                <td style={{ color: 'rgba(255,255,255,0.85)', fontWeight: 600 }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ width: 8, height: 8, borderRadius: '50%', background: cat.color, flexShrink: 0 }} />
                    {cat.name}
                  </span>
                </td>
                <td style={{ color: 'rgba(255,255,255,0.45)', fontSize: '0.82rem' }}>{cat.description || '—'}</td>
                <td>{cat.postCount || 0}</td>
                <td>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button className="posts-table__action" onClick={() => openEdit(cat)} title="Edit"><Edit3 size={14} /></button>
                    <button className="posts-table__action posts-table__action--danger" onClick={() => handleDelete(cat._id, cat.name)} title="Delete"><Trash2 size={14} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <div className="admin-modal-overlay" onClick={() => setModalOpen(false)}>
          <div className="admin-modal" style={{ maxWidth: 440 }} onClick={e => e.stopPropagation()}>
            <div className="admin-modal__header">
              <h2>{editing ? 'Edit Category' : 'New Category'}</h2>
              <button className="admin-modal__close" onClick={() => setModalOpen(false)}><X size={18} /></button>
            </div>
            <div className="admin-modal__body">
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div className="editor-field">
                  <label>Name *</label>
                  <input className="editor-input" placeholder="e.g. Food & Drink" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
                </div>
                <div className="editor-field">
                  <label>Icon (emoji)</label>
                  <input className="editor-input" placeholder="e.g. 🍜" value={form.icon} onChange={e => setForm(f => ({ ...f, icon: e.target.value }))} />
                </div>
                <div className="editor-field">
                  <label>Colour</label>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    <input type="color" value={form.color} onChange={e => setForm(f => ({ ...f, color: e.target.value }))}
                      style={{ width: 40, height: 36, border: 'none', borderRadius: 6, cursor: 'pointer', background: 'transparent' }} />
                    <input className="editor-input" value={form.color} onChange={e => setForm(f => ({ ...f, color: e.target.value }))} style={{ flex: 1 }} />
                  </div>
                </div>
                <div className="editor-field">
                  <label>Description</label>
                  <textarea className="editor-input" placeholder="Short description…" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} rows={3} />
                </div>
              </div>
            </div>
            <div className="admin-modal__footer">
              <button className="admin-btn admin-btn--secondary" onClick={() => setModalOpen(false)}>Cancel</button>
              <button className="admin-btn admin-btn--primary" onClick={handleSave} disabled={saving}>
                {saving ? 'Saving…' : <><Check size={15} /> Save</>}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
