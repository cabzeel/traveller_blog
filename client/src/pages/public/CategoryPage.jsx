// CategoryPage.jsx
import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import SEOHead from '../../components/ui/SEOHead';
import PostCard from '../../components/blog/PostCard';
import api from '../../utils/api';
import { postTypeLabels, postTypeIcons } from '../../utils/helpers';
import './Stories.css';

export default function CategoryPage() {
  const { type } = useParams();
  const [posts, setPosts] = useState([]);
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);

  const label = postTypeLabels[type] || type;
  const icon = postTypeIcons[type] || '✈️';

  useEffect(() => {
    const fetch = async () => {
      setLoading(true);
      try {
        const { data } = await api.get(`/posts?postType=${type}&page=${page}&limit=9&sort=-publishedAt`);
        setPosts(data.posts);
        setPagination(data.pagination);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [type, page]);

  return (
    <>
      <SEOHead
        title={label}
        description={`Browse all ${label} stories on traveller-paradise.`}
        url={`/category/${type}`}
      />
      <div className="stories-page">
        <div className="stories-hero">
          <div className="container">
            <p className="stories-hero__label">Category</p>
            <h1>{icon} {label}</h1>
            <p className="stories-hero__sub">{pagination.total || 0} stories in this category</p>
          </div>
        </div>
        <div className="container">
          <div style={{ padding: '32px 0' }}>
            {loading ? (
              <div className="stories-grid">
                {[...Array(9)].map((_, i) => (
                  <div key={i} style={{ borderRadius: 16, overflow: 'hidden', background: 'white' }}>
                    <div className="skeleton" style={{ height: 220 }} />
                    <div style={{ padding: '20px 22px', display: 'flex', flexDirection: 'column', gap: 10 }}>
                      <div className="skeleton" style={{ height: 13, width: '35%' }} />
                      <div className="skeleton" style={{ height: 20 }} />
                    </div>
                  </div>
                ))}
              </div>
            ) : posts.length === 0 ? (
              <div className="stories-empty">
                <span>🌍</span>
                <h3>No stories here yet</h3>
                <p>Check back soon — adventures are being documented!</p>
              </div>
            ) : (
              <div className="stories-grid">
                {posts.map(p => <PostCard key={p._id} post={p} />)}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
