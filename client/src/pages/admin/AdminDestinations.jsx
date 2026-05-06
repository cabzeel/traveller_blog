import { useState, useEffect } from 'react';
import { PlusCircle, Edit3, Trash2, Globe, X, Check } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../utils/api';
import './AdminDashboard.css';
import './AdminPosts.css';
import './AdminDestinations.css';

const CONTINENTS = ['Africa', 'Asia', 'Europe', 'North America', 'South America', 'Oceania', 'Antarctica'];

const emptyDest = {
  name: '', country: '', continent: 'Africa', description: '',
  currency: '', language: '', timezone: '', bestTimeToVisit: '',
  featured: false, coverImage: { url: '' }
};

export default function AdminDestinations() {
  const [destinations, setDestinations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyDest);
  const [saving, setSaving] = useState(false);

  const fetchDestinations = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/destinations?limit=100');
      setDestinations(data.destinations);
    } catch {
      toast.error('Failed to load destinations');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchDestinations(); }, []);

  const openNew = () => {
    setEditing(null);
    setForm(emptyDest);
    setModalOpen(true);
  };

  const openEdit = (dest) => {
    setEditing(dest);
    setForm({
      name: dest.name,
      country: dest.country,
      continent: dest.continent,
      description: dest.description || '',
      currency: dest.currency || '',
      language: dest.language || '',
      timezone: dest.timezone || '',
      bestTimeToVisit: dest.bestTimeToVisit || '',
      featured: dest.featured,
      coverImage: dest.coverImage || { url: '' }
    });
    setModalOpen(true);
  };

  const handleSave = async () => {
    if (!form.name.trim() || !form.country.trim()) {
      return toast.error('Name and country are required');
    }
    setSaving(true);
    try {
      if (editing) {
        await api.put(`/destinations/${editing._id}`, form);
        toast.success('Destination updated');
      } else {
        await api.post('/destinations', form);
        toast.success('Destination created');
      }
      setModalOpen(false);
      fetchDestinations();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete "${name}"?`)) return;
    try {
      await api.delete(`/destinations/${id}`);
      toast.success('Deleted');
      fetchDestinations();
    } catch {
      toast.error('Failed to delete');
    }
  };

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  return (
    <div className="admin-page">
      <div className="admin-page__header">
        <div>
          <h1>Destinations</h1>
          <p>Manage all the places featured on traveller-paradise.</p>
        </div>
        <button className="admin-btn admin-btn--primary" onClick={openNew}>
          <PlusCircle size={16} /> Add Destination
        </button>
      </div>

      <div className="dest-grid">
        {loading ? (
          [...Array(6)].map((_, i) => (
            <div key={i} className="skeleton" style={{ height: 160, borderRadius: 12 }} />
          ))
        ) : destinations.length === 0 ? (
          <div className="dash-empty">No destinations yet.</div>
        ) : (
          destinations.map((d) => (
            <div key={d._id} className="dest-card">
              <div className="dest-card__img">
                {d.coverImage?.url ? (
                  <img src={d.coverImage.url} alt={d.name} />
                ) : (
                  <div className="dest-card__placeholder"><Globe size={28} /></div>
                )}
                {d.featured && <span className="dest-card__featured">★ Featured</span>}
              </div>
              <div className="dest-card__body">
                <h3>{d.name}</h3>
                <p>{d.country} · {d.continent}</p>
                <span>{d.postCount || 0} stories</span>
              </div>
              <div className="dest-card__actions">
                <button
                  className="posts-table__action"
                  onClick={() => openEdit(d)}
                  title="Edit"
                >
                  <Edit3 size={14} />
                </button>
                <button
                  className="posts-table__action posts-table__action--danger"
                  onClick={() => handleDelete(d._id, d.name)}
                  title="Delete"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Modal */}
      {modalOpen && (
        <div className="admin-modal-overlay" onClick={() => setModalOpen(false)}>
          <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal__header">
              <h2>{editing ? 'Edit Destination' : 'New Destination'}</h2>
              <button className="admin-modal__close" onClick={() => setModalOpen(false)}>
                <X size={18} />
              </button>
            </div>
            <div className="admin-modal__body">
              <div className="modal-grid">
                <div className="editor-field">
                  <label>Name *</label>
                  <input className="editor-input" placeholder="e.g. Santorini" value={form.name} onChange={e => set('name', e.target.value)} />
                </div>
                <div className="editor-field">
                  <label>Country *</label>
                  <input className="editor-input" placeholder="e.g. Greece" value={form.country} onChange={e => set('country', e.target.value)} />
                </div>
                <div className="editor-field">
                  <label>Continent</label>
                  <select className="editor-select" value={form.continent} onChange={e => set('continent', e.target.value)}>
                    {CONTINENTS.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div className="editor-field">
                  <label>Currency</label>
                  <input className="editor-input" placeholder="e.g. EUR" value={form.currency} onChange={e => set('currency', e.target.value)} />
                </div>
                <div className="editor-field">
                  <label>Language</label>
                  <input className="editor-input" placeholder="e.g. Greek" value={form.language} onChange={e => set('language', e.target.value)} />
                </div>
                <div className="editor-field">
                  <label>Best Time to Visit</label>
                  <input className="editor-input" placeholder="e.g. April–October" value={form.bestTimeToVisit} onChange={e => set('bestTimeToVisit', e.target.value)} />
                </div>
                <div className="editor-field modal-full">
                  <label>Cover Image URL</label>
                  <input className="editor-input" placeholder="https://..." value={form.coverImage.url} onChange={e => set('coverImage', { ...form.coverImage, url: e.target.value })} />
                </div>
                <div className="editor-field modal-full">
                  <label>Description</label>
                  <textarea className="editor-input" placeholder="Brief description…" value={form.description} onChange={e => set('description', e.target.value)} rows={3} />
                </div>
                <div className="editor-field modal-full">
                  <label className="editor-checkbox">
                    <input type="checkbox" checked={form.featured} onChange={e => set('featured', e.target.checked)} />
                    Featured destination
                  </label>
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
