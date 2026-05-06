import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { PlusCircle, Edit3, Trash2, Eye, Search, Filter, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../utils/api';
import { formatDateShort, postTypeLabels, postTypeIcons } from '../../utils/helpers';
import '../admin/AdminDashboard.css';
import './AdminPosts.css';

const STATUSES = ['all', 'published', 'draft', 'archived'];

export default function AdminPosts() {
  const [posts, setPosts] = useState([]);
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [page, setPage] = useState(1);

  const fetchPosts = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 15 });
      if (status !== 'all') params.set('status', status);
      if (search) params.set('search', search);
      const { data } = await api.get(`/posts/admin/all?${params}`);
      setPosts(data.posts);
      setPagination(data.pagination);
    } catch (err) {
      toast.error('Failed to load posts');
    } finally {
      setLoading(false);
    }
  }, [page, status, search]);

  useEffect(() => { fetchPosts(); }, [fetchPosts]);

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Delete "${title}"? This cannot be undone.`)) return;
    try {
      await api.delete(`/posts/${id}`);
      toast.success('Post deleted');
      fetchPosts();
    } catch {
      toast.error('Failed to delete post');
    }
  };

  const handlePublish = async (id) => {
    try {
      await api.patch(`/posts/${id}/publish`);
      toast.success('Post published!');
      fetchPosts();
    } catch {
      toast.error('Failed to publish');
    }
  };

  return (
    <div className="admin-page">
      <div className="admin-page__header">
        <div>
          <h1>Posts</h1>
          <p>Manage all your travel stories and guides.</p>
        </div>
        <Link to="/admin/posts/new" className="admin-btn admin-btn--primary">
          <PlusCircle size={16} /> New Post
        </Link>
      </div>

      {/* Filters */}
      <div className="posts-filters">
        <div className="posts-filters__search">
          <Search size={15} />
          <input
            type="text"
            placeholder="Search posts..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          />
        </div>
        <div className="posts-filters__tabs">
          {STATUSES.map((s) => (
            <button
              key={s}
              className={`posts-filter-tab ${status === s ? 'active' : ''}`}
              onClick={() => { setStatus(s); setPage(1); }}
            >
              {s.charAt(0).toUpperCase() + s.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="posts-table-wrap">
        <table className="dash-table posts-table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Type</th>
              <th>Status</th>
              <th>Views</th>
              <th>Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              [...Array(8)].map((_, i) => (
                <tr key={i}>
                  {[...Array(6)].map((_, j) => (
                    <td key={j}><div className="skeleton" style={{ height: 14, borderRadius: 4 }} /></td>
                  ))}
                </tr>
              ))
            ) : posts.length === 0 ? (
              <tr><td colSpan={6} style={{ textAlign: 'center', padding: '40px', color: 'rgba(255,255,255,0.3)' }}>No posts found.</td></tr>
            ) : (
              posts.map((post) => (
                <tr key={post._id}>
                  <td className="dash-table__title posts-table__title">
                    <Link to={`/admin/posts/${post._id}/edit`} className="posts-table__title-link">
                      {post.title}
                    </Link>
                    {post.featured && <span className="posts-table__featured-badge">★ Featured</span>}
                  </td>
                  <td>
                    <span className="posts-table__type">
                      {postTypeIcons[post.postType]} {postTypeLabels[post.postType]}
                    </span>
                  </td>
                  <td><span className={`dash-status dash-status--${post.status}`}>{post.status}</span></td>
                  <td>{post.views?.toLocaleString() || 0}</td>
                  <td>{formatDateShort(post.createdAt)}</td>
                  <td>
                    <div className="posts-table__actions">
                      {post.status === 'draft' && (
                        <button
                          className="posts-table__action posts-table__action--publish"
                          onClick={() => handlePublish(post._id)}
                          title="Publish"
                        >
                          <CheckCircle size={15} />
                        </button>
                      )}
                      <Link
                        to={`/stories/${post.slug}`}
                        target="_blank"
                        className="posts-table__action"
                        title="View"
                      >
                        <Eye size={15} />
                      </Link>
                      <Link
                        to={`/admin/posts/${post._id}/edit`}
                        className="posts-table__action"
                        title="Edit"
                      >
                        <Edit3 size={15} />
                      </Link>
                      <button
                        className="posts-table__action posts-table__action--danger"
                        onClick={() => handleDelete(post._id, post.title)}
                        title="Delete"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {pagination.pages > 1 && (
        <div className="posts-pagination">
          {[...Array(pagination.pages)].map((_, i) => (
            <button
              key={i}
              className={`posts-page-btn ${page === i + 1 ? 'active' : ''}`}
              onClick={() => setPage(i + 1)}
            >
              {i + 1}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
