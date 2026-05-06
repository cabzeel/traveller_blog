import { useState, useEffect } from 'react';
import { PlusCircle, Edit3, X, Check, UserCheck, UserX } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../utils/api';
import useAuthStore from '../../context/authStore';
import { formatDateShort } from '../../utils/helpers';
import './AdminDashboard.css';
import './AdminPosts.css';
import './AdminDestinations.css';

const emptyUser = { name: '', email: '', password: '', role: 'editor' };

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyUser);
  const [saving, setSaving] = useState(false);
  const { isAdmin, user: currentUser } = useAuthStore();

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/auth/users');
      setUsers(data.users);
    } catch {
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchUsers(); }, []);

  const openNew = () => { setEditing(null); setForm(emptyUser); setModalOpen(true); };
  const openEdit = (u) => {
    setEditing(u);
    setForm({ name: u.name, email: u.email, password: '', role: u.role });
    setModalOpen(true);
  };

  const handleSave = async () => {
    if (!form.name.trim() || !form.email.trim()) return toast.error('Name and email required');
    if (!editing && !form.password) return toast.error('Password required for new users');
    setSaving(true);
    try {
      if (editing) {
        const payload = { name: form.name, role: form.role };
        await api.put(`/auth/users/${editing._id}`, payload);
        toast.success('User updated');
      } else {
        await api.post('/auth/register', form);
        toast.success('User created');
      }
      setModalOpen(false);
      fetchUsers();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (u) => {
    try {
      await api.put(`/auth/users/${u._id}`, { isActive: !u.isActive });
      toast.success(u.isActive ? 'User deactivated' : 'User activated');
      fetchUsers();
    } catch {
      toast.error('Failed');
    }
  };

  return (
    <div className="admin-page">
      <div className="admin-page__header">
        <div>
          <h1>Team</h1>
          <p>Manage who can access the admin panel.</p>
        </div>
        {isAdmin() && (
          <button className="admin-btn admin-btn--primary" onClick={openNew}>
            <PlusCircle size={16} /> Add Member
          </button>
        )}
      </div>

      <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 14, overflow: 'hidden' }}>
        <table className="dash-table">
          <thead>
            <tr>
              <th>User</th>
              <th>Role</th>
              <th>Status</th>
              <th>Joined</th>
              {isAdmin() && <th>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              [...Array(4)].map((_, i) => (
                <tr key={i}>{[...Array(5)].map((_, j) => <td key={j}><div className="skeleton" style={{ height: 14, borderRadius: 4 }} /></td>)}</tr>
              ))
            ) : users.map((u) => (
              <tr key={u._id}>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <img
                      src={u.avatar || '/avatar-placeholder.jpg'}
                      alt={u.name}
                      style={{ width: 32, height: 32, borderRadius: '50%', objectFit: 'cover', border: '2px solid rgba(255,255,255,0.1)' }}
                    />
                    <div>
                      <div style={{ fontSize: '0.875rem', color: 'rgba(255,255,255,0.85)', fontWeight: 600 }}>
                        {u.name} {u._id === currentUser?._id && <span style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.35)' }}>(you)</span>}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.35)' }}>{u.email}</div>
                    </div>
                  </div>
                </td>
                <td>
                  <span style={{
                    padding: '3px 10px', borderRadius: 4, fontSize: '0.72rem', fontWeight: 700,
                    textTransform: 'uppercase', letterSpacing: '0.05em',
                    background: u.role === 'admin' ? 'rgba(193,80,46,0.2)' : 'rgba(255,255,255,0.07)',
                    color: u.role === 'admin' ? 'var(--terracotta-light)' : 'rgba(255,255,255,0.55)'
                  }}>
                    {u.role}
                  </span>
                </td>
                <td>
                  <span className={`dash-status ${u.isActive ? 'dash-status--published' : 'dash-status--archived'}`}>
                    {u.isActive ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.82rem' }}>{formatDateShort(u.createdAt)}</td>
                {isAdmin() && (
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button className="posts-table__action" onClick={() => openEdit(u)} title="Edit"><Edit3 size={14} /></button>
                      {u._id !== currentUser?._id && (
                        <button
                          className={`posts-table__action ${u.isActive ? 'posts-table__action--danger' : ''}`}
                          onClick={() => toggleActive(u)}
                          title={u.isActive ? 'Deactivate' : 'Activate'}
                        >
                          {u.isActive ? <UserX size={14} /> : <UserCheck size={14} />}
                        </button>
                      )}
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <div className="admin-modal-overlay" onClick={() => setModalOpen(false)}>
          <div className="admin-modal" style={{ maxWidth: 440 }} onClick={e => e.stopPropagation()}>
            <div className="admin-modal__header">
              <h2>{editing ? 'Edit User' : 'New Team Member'}</h2>
              <button className="admin-modal__close" onClick={() => setModalOpen(false)}><X size={18} /></button>
            </div>
            <div className="admin-modal__body">
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div className="editor-field">
                  <label>Full Name *</label>
                  <input className="editor-input" placeholder="Name" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
                </div>
                {!editing && (
                  <>
                    <div className="editor-field">
                      <label>Email *</label>
                      <input className="editor-input" type="email" placeholder="email@example.com" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
                    </div>
                    <div className="editor-field">
                      <label>Password *</label>
                      <input className="editor-input" type="password" placeholder="Min 8 characters" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} />
                    </div>
                  </>
                )}
                <div className="editor-field">
                  <label>Role</label>
                  <select className="editor-select" value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value }))}>
                    <option value="editor">Editor</option>
                    <option value="admin">Admin</option>
                  </select>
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
