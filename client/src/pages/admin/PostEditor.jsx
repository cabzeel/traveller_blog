import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Image from '@tiptap/extension-image';
import Link from '@tiptap/extension-link';
import Placeholder from '@tiptap/extension-placeholder';
import { Save, Eye, Send, ArrowLeft, Upload, X, Image as ImageIcon } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../utils/api';
import useAuthStore from '../../context/authStore';
import './PostEditor.css';

const POST_TYPES = [
  'travel-story', 'weather-guide', 'places-to-chill',
  'places-to-stay', 'things-to-do', 'food-and-drink', 'travel-tips'
];

const SEASONS = ['', 'spring', 'summer', 'autumn', 'winter', 'year-round'];
const CONTINENTS = ['Africa', 'Asia', 'Europe', 'North America', 'South America', 'Oceania'];

const defaultForm = {
  title: '', excerpt: '', postType: 'travel-story',
  status: 'draft', featured: false,
  coverImage: { url: '', alt: '' },
  tags: '',
  location: { country: '', city: '' },
  weather: { season: '', avgTemp: '', climate: '' },
  seo: { metaTitle: '', metaDescription: '' },
  category: '', destination: '',
};

export default function PostEditor() {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const navigate = useNavigate();
  const { user } = useAuthStore();

  const [form, setForm] = useState(defaultForm);
  const [categories, setCategories] = useState([]);
  const [destinations, setDestinations] = useState([]);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [activeTab, setActiveTab] = useState('content');

  const editor = useEditor({
    extensions: [
      StarterKit,
      Image.configure({ inline: false }),
      Link.configure({ openOnClick: false }),
      Placeholder.configure({ placeholder: 'Tell your story…' }),
    ],
    content: '',
  });

  useEffect(() => {
    const fetchMeta = async () => {
      const [catRes, destRes] = await Promise.all([
        api.get('/categories'),
        api.get('/destinations?limit=100'),
      ]);
      setCategories(catRes.data.categories);
      setDestinations(destRes.data.destinations);
    };
    fetchMeta();
  }, []);

  useEffect(() => {
    if (!isEditing || !editor) return;
    const fetchPost = async () => {
      try {
        const { data } = await api.get(`/posts/admin/all?limit=1`);
        const postRes = await api.get(`/posts/admin/${id}`).catch(() => null);
        if (postRes) {
          const p = postRes.data.post;
          setForm({
            title: p.title || '',
            excerpt: p.excerpt || '',
            postType: p.postType || 'travel-story',
            status: p.status || 'draft',
            featured: p.featured || false,
            coverImage: p.coverImage || { url: '', alt: '' },
            tags: (p.tags || []).join(', '),
            location: p.location || { country: '', city: '' },
            weather: p.weather || { season: '', avgTemp: '', climate: '' },
            seo: p.seo || { metaTitle: '', metaDescription: '' },
            category: p.category?._id || p.category || '',
            destination: p.destination?._id || p.destination || '',
          });
          editor.commands.setContent(p.content || '');
        }
      } catch (err) {
        toast.error('Failed to load post');
      }
    };
    fetchPost();
  }, [isEditing, id, editor]);

  const setField = (path, value) => {
    const keys = path.split('.');
    setForm((prev) => {
      const next = { ...prev };
      let cur = next;
      for (let i = 0; i < keys.length - 1; i++) {
        cur[keys[i]] = { ...cur[keys[i]] };
        cur = cur[keys[i]];
      }
      cur[keys[keys.length - 1]] = value;
      return next;
    });
  };

  const handleCoverUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('image', file);
      const { data } = await api.post('/upload/image', fd);
      setField('coverImage.url', data.url);
      toast.success('Cover image uploaded');
    } catch {
      toast.error('Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (publishNow = false) => {
    if (!form.title.trim()) return toast.error('Title is required');
    if (!form.category) return toast.error('Category is required');

    setSaving(true);
    try {
      const payload = {
        ...form,
        content: editor?.getHTML() || '',
        tags: form.tags.split(',').map((t) => t.trim()).filter(Boolean),
        status: publishNow ? 'published' : form.status,
      };

      if (isEditing) {
        await api.put(`/posts/${id}`, payload);
        toast.success('Post updated!');
      } else {
        const { data } = await api.post('/posts', payload);
        toast.success('Post created!');
        navigate(`/admin/posts/${data.post._id}/edit`);
      }
    } catch (err) {
      toast.error(err.response?.data?.error || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="post-editor">
      {/* Header */}
      <div className="post-editor__header">
        <button className="post-editor__back" onClick={() => navigate('/admin/posts')}>
          <ArrowLeft size={16} /> Posts
        </button>
        <h1>{isEditing ? 'Edit Post' : 'New Post'}</h1>
        <div className="post-editor__header-actions">
          <button
            className="admin-btn admin-btn--secondary"
            onClick={() => handleSave(false)}
            disabled={saving}
          >
            <Save size={15} /> {saving ? 'Saving…' : 'Save Draft'}
          </button>
          <button
            className="admin-btn admin-btn--primary"
            onClick={() => handleSave(true)}
            disabled={saving}
          >
            <Send size={15} /> Publish
          </button>
        </div>
      </div>

      <div className="post-editor__body">
        {/* Main editor */}
        <div className="post-editor__main">
          <input
            className="post-editor__title-input"
            placeholder="Post Title…"
            value={form.title}
            onChange={(e) => setField('title', e.target.value)}
          />
          <textarea
            className="post-editor__excerpt-input"
            placeholder="Brief excerpt / summary (shown in cards and SEO)…"
            value={form.excerpt}
            onChange={(e) => setField('excerpt', e.target.value)}
            rows={2}
          />

          {/* Editor toolbar */}
          {editor && (
            <div className="editor-toolbar">
              {[
                { label: 'B', action: () => editor.chain().focus().toggleBold().run(), active: editor.isActive('bold') },
                { label: 'I', action: () => editor.chain().focus().toggleItalic().run(), active: editor.isActive('italic') },
                { label: 'H2', action: () => editor.chain().focus().toggleHeading({ level: 2 }).run(), active: editor.isActive('heading', { level: 2 }) },
                { label: 'H3', action: () => editor.chain().focus().toggleHeading({ level: 3 }).run(), active: editor.isActive('heading', { level: 3 }) },
                { label: '""', action: () => editor.chain().focus().toggleBlockquote().run(), active: editor.isActive('blockquote') },
                { label: '• List', action: () => editor.chain().focus().toggleBulletList().run(), active: editor.isActive('bulletList') },
                { label: '1. List', action: () => editor.chain().focus().toggleOrderedList().run(), active: editor.isActive('orderedList') },
                { label: '—', action: () => editor.chain().focus().setHorizontalRule().run() },
              ].map(({ label, action, active }) => (
                <button
                  key={label}
                  type="button"
                  className={`editor-toolbar__btn ${active ? 'active' : ''}`}
                  onClick={action}
                >
                  {label}
                </button>
              ))}
            </div>
          )}

          <div className="editor-content-wrap">
            <EditorContent editor={editor} className="editor-content" />
          </div>
        </div>

        {/* Sidebar */}
        <aside className="post-editor__sidebar">
          {/* Tabs */}
          <div className="editor-tabs">
            {['content', 'seo', 'weather'].map((tab) => (
              <button
                key={tab}
                className={`editor-tab ${activeTab === tab ? 'active' : ''}`}
                onClick={() => setActiveTab(tab)}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </div>

          {activeTab === 'content' && (
            <div className="editor-panel">
              {/* Cover image */}
              <div className="editor-field">
                <label>Cover Image</label>
                {form.coverImage.url ? (
                  <div className="editor-cover-preview">
                    <img src={form.coverImage.url} alt="" />
                    <button
                      className="editor-cover-remove"
                      onClick={() => setField('coverImage.url', '')}
                    >
                      <X size={14} />
                    </button>
                  </div>
                ) : (
                  <label className="editor-upload-zone">
                    <input type="file" accept="image/*" onChange={handleCoverUpload} hidden />
                    {uploading ? (
                      <span className="editor-upload-zone__loading">Uploading…</span>
                    ) : (
                      <>
                        <Upload size={20} />
                        <span>Click to upload cover</span>
                        <small>JPG, PNG, WEBP up to 5MB</small>
                      </>
                    )}
                  </label>
                )}
                {form.coverImage.url && (
                  <input
                    className="editor-input"
                    placeholder="Alt text"
                    value={form.coverImage.alt}
                    onChange={(e) => setField('coverImage.alt', e.target.value)}
                    style={{ marginTop: 8 }}
                  />
                )}
              </div>

              {/* Type */}
              <div className="editor-field">
                <label>Post Type *</label>
                <select
                  className="editor-select"
                  value={form.postType}
                  onChange={(e) => setField('postType', e.target.value)}
                >
                  {POST_TYPES.map((t) => (
                    <option key={t} value={t}>{t.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}</option>
                  ))}
                </select>
              </div>

              {/* Category */}
              <div className="editor-field">
                <label>Category *</label>
                <select
                  className="editor-select"
                  value={form.category}
                  onChange={(e) => setField('category', e.target.value)}
                >
                  <option value="">Select category…</option>
                  {categories.map((c) => (
                    <option key={c._id} value={c._id}>{c.name}</option>
                  ))}
                </select>
              </div>

              {/* Destination */}
              <div className="editor-field">
                <label>Destination</label>
                <select
                  className="editor-select"
                  value={form.destination}
                  onChange={(e) => setField('destination', e.target.value)}
                >
                  <option value="">No destination</option>
                  {destinations.map((d) => (
                    <option key={d._id} value={d._id}>{d.name}, {d.country}</option>
                  ))}
                </select>
              </div>

              {/* Location */}
              <div className="editor-field">
                <label>Location</label>
                <div className="editor-row">
                  <input
                    className="editor-input"
                    placeholder="Country"
                    value={form.location.country}
                    onChange={(e) => setField('location.country', e.target.value)}
                  />
                  <input
                    className="editor-input"
                    placeholder="City"
                    value={form.location.city}
                    onChange={(e) => setField('location.city', e.target.value)}
                  />
                </div>
              </div>

              {/* Tags */}
              <div className="editor-field">
                <label>Tags <small>(comma-separated)</small></label>
                <input
                  className="editor-input"
                  placeholder="e.g. beach, budget, solo"
                  value={form.tags}
                  onChange={(e) => setField('tags', e.target.value)}
                />
              </div>

              {/* Options */}
              <div className="editor-field">
                <label className="editor-checkbox">
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) => setField('featured', e.target.checked)}
                  />
                  Featured post
                </label>
              </div>
            </div>
          )}

          {activeTab === 'seo' && (
            <div className="editor-panel">
              <div className="editor-field">
                <label>SEO Title <small>(max 70 chars)</small></label>
                <input
                  className="editor-input"
                  placeholder="Leave blank to use post title"
                  value={form.seo.metaTitle}
                  onChange={(e) => setField('seo.metaTitle', e.target.value)}
                  maxLength={70}
                />
                <span className="editor-char-count">{form.seo.metaTitle.length}/70</span>
              </div>
              <div className="editor-field">
                <label>Meta Description <small>(max 160 chars)</small></label>
                <textarea
                  className="editor-input"
                  placeholder="Leave blank to use excerpt"
                  value={form.seo.metaDescription}
                  onChange={(e) => setField('seo.metaDescription', e.target.value)}
                  maxLength={160}
                  rows={3}
                />
                <span className="editor-char-count">{form.seo.metaDescription.length}/160</span>
              </div>
              <div className="editor-seo-preview">
                <p className="editor-seo-preview__title">{form.seo.metaTitle || form.title || 'Post Title'}</p>
                <p className="editor-seo-preview__url">traveller-paradise.blog/stories/your-slug</p>
                <p className="editor-seo-preview__desc">{form.seo.metaDescription || form.excerpt || 'Post description will appear here...'}</p>
              </div>
            </div>
          )}

          {activeTab === 'weather' && (
            <div className="editor-panel">
              <div className="editor-field">
                <label>Season</label>
                <select
                  className="editor-select"
                  value={form.weather.season}
                  onChange={(e) => setField('weather.season', e.target.value)}
                >
                  {SEASONS.map((s) => (
                    <option key={s} value={s}>{s || 'Not specified'}</option>
                  ))}
                </select>
              </div>
              <div className="editor-field">
                <label>Average Temperature</label>
                <input
                  className="editor-input"
                  placeholder="e.g. 28°C / 82°F"
                  value={form.weather.avgTemp}
                  onChange={(e) => setField('weather.avgTemp', e.target.value)}
                />
              </div>
              <div className="editor-field">
                <label>Climate Description</label>
                <textarea
                  className="editor-input"
                  placeholder="Describe the climate, rainfall, best time to go…"
                  value={form.weather.climate}
                  onChange={(e) => setField('weather.climate', e.target.value)}
                  rows={4}
                />
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
