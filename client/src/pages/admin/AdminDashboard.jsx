import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  FileText, Globe, Tag, Users, Eye, TrendingUp,
  PlusCircle, Edit3, BarChart2, Clock
} from 'lucide-react';
import api from '../../utils/api';
import { formatDateShort, postTypeLabels, postTypeIcons } from '../../utils/helpers';
import './AdminDashboard.css';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const { data } = await api.get('/stats/dashboard');
        setStats(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  if (loading) return (
    <div className="admin-page">
      <div className="admin-page__header">
        <h1>Dashboard</h1>
      </div>
      <div className="dash-overview">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="skeleton" style={{ height: 110, borderRadius: 12 }} />
        ))}
      </div>
    </div>
  );

  const { overview, topPosts, recentPosts, postsByType } = stats || {};

  const overviewCards = [
    { label: 'Total Posts', value: overview?.totalPosts, icon: FileText, color: '#C1502E' },
    { label: 'Published', value: overview?.publishedPosts, icon: Globe, color: '#6B7C5C' },
    { label: 'Drafts', value: overview?.draftPosts, icon: Edit3, color: '#D97706' },
    { label: 'Destinations', value: overview?.totalDestinations, icon: Globe, color: '#8B5CF6' },
    { label: 'Total Views', value: overview?.totalViews?.toLocaleString(), icon: Eye, color: '#0EA5E9' },
    { label: 'Team Members', value: overview?.totalUsers, icon: Users, color: '#EC4899' },
  ];

  return (
    <div className="admin-page">
      <div className="admin-page__header">
        <div>
          <h1>Dashboard</h1>
          <p>Welcome back! Here's what's happening on traveller-paradise.</p>
        </div>
        <Link to="/admin/posts/new" className="admin-btn admin-btn--primary">
          <PlusCircle size={16} /> New Post
        </Link>
      </div>

      {/* Overview cards */}
      <div className="dash-overview">
        {overviewCards.map(({ label, value, icon: Icon, color }) => (
          <div className="dash-card" key={label}>
            <div className="dash-card__icon" style={{ '--card-color': color }}>
              <Icon size={20} />
            </div>
            <div className="dash-card__body">
              <span className="dash-card__value">{value ?? '—'}</span>
              <span className="dash-card__label">{label}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="dash-grid">
        {/* Top Posts */}
        <div className="dash-panel">
          <div className="dash-panel__head">
            <h3><TrendingUp size={16} /> Top Posts by Views</h3>
          </div>
          <div className="dash-panel__body">
            {topPosts?.length ? topPosts.map((post, i) => (
              <div key={post._id} className="dash-post-row">
                <span className="dash-post-row__rank">#{i + 1}</span>
                <div className="dash-post-row__info">
                  <Link to={`/stories/${post.slug}`} target="_blank" className="dash-post-row__title">
                    {post.title}
                  </Link>
                  <span>{formatDateShort(post.publishedAt)}</span>
                </div>
                <div className="dash-post-row__views">
                  <Eye size={13} /> {post.views?.toLocaleString()}
                </div>
              </div>
            )) : <p className="dash-empty">No published posts yet.</p>}
          </div>
        </div>

        {/* Posts by Type */}
        <div className="dash-panel">
          <div className="dash-panel__head">
            <h3><BarChart2 size={16} /> Posts by Type</h3>
          </div>
          <div className="dash-panel__body">
            {postsByType?.map(({ _id, count }) => (
              <div key={_id} className="dash-type-row">
                <span className="dash-type-row__icon">{postTypeIcons[_id] || '📄'}</span>
                <span className="dash-type-row__label">{postTypeLabels[_id] || _id}</span>
                <div className="dash-type-row__bar">
                  <div
                    className="dash-type-row__fill"
                    style={{ width: `${Math.min((count / (overview?.totalPosts || 1)) * 100, 100)}%` }}
                  />
                </div>
                <span className="dash-type-row__count">{count}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Posts */}
        <div className="dash-panel dash-panel--wide">
          <div className="dash-panel__head">
            <h3><Clock size={16} /> Recent Posts</h3>
            <Link to="/admin/posts" className="dash-panel__link">View all</Link>
          </div>
          <div className="dash-panel__body">
            <table className="dash-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Type</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {recentPosts?.map((post) => (
                  <tr key={post._id}>
                    <td className="dash-table__title">{post.title}</td>
                    <td>{postTypeIcons[post.postType]} {postTypeLabels[post.postType]}</td>
                    <td>
                      <span className={`dash-status dash-status--${post.status}`}>
                        {post.status}
                      </span>
                    </td>
                    <td>{formatDateShort(post.createdAt)}</td>
                    <td>
                      <Link to={`/admin/posts/${post._id}/edit`} className="dash-action-link">
                        <Edit3 size={14} />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
