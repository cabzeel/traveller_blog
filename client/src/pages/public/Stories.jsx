import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, Search, X } from 'lucide-react';
import SEOHead from '../../components/ui/SEOHead';
import PostCard from '../../components/blog/PostCard';
import api from '../../utils/api';
import { postTypeLabels, postTypeIcons } from '../../utils/helpers';
import './Stories.css';

const POST_TYPES = ['', 'travel-story', 'weather-guide', 'places-to-chill', 'places-to-stay', 'things-to-do', 'food-and-drink', 'travel-tips'];

export default function Stories() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [posts, setPosts] = useState([]);
  const [pagination, setPagination] = useState({});
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const currentPage = Number(searchParams.get('page') || 1);
  const currentSearch = searchParams.get('search') || '';
  const currentType = searchParams.get('postType') || '';
  const currentCategory = searchParams.get('category') || '';

  const fetchPosts = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: currentPage,
        limit: 9,
        sort: '-publishedAt',
      });
      if (currentSearch) params.set('search', currentSearch);
      if (currentType) params.set('postType', currentType);
      if (currentCategory) params.set('category', currentCategory);

      const { data } = await api.get(`/posts?${params}`);
      setPosts(data.posts);
      setPagination(data.pagination);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [currentPage, currentSearch, currentType, currentCategory]);

  useEffect(() => { fetchPosts(); }, [fetchPosts]);

  useEffect(() => {
    api.get('/categories').then(({ data }) => setCategories(data.categories));
  }, []);

  const setParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    next.delete('page');
    setSearchParams(next);
  };

  const clearFilters = () => {
    setSearchParams({});
  };

  const hasFilters = currentSearch || currentType || currentCategory;

  return (
    <>
      <SEOHead
        title="All Stories"
        description="Browse all travel stories, weather guides, destination tips, and more."
        url="/stories"
      />

      <div className="stories-page">
        {/* Page hero */}
        <div className="stories-hero">
          <div className="container">
            <p className="stories-hero__label">All Stories</p>
            <h1>Every journey, <em>documented.</em></h1>
            <p className="stories-hero__sub">
              {pagination.total ? `${pagination.total} stories from around the world` : 'Stories from around the world'}
            </p>
          </div>
        </div>

        <div className="container">
          {/* Filters bar */}
          <div className="stories-filters">
            <div className="stories-filters__search">
              <Search size={15} />
              <input
                type="text"
                placeholder="Search stories, destinations, tags…"
                value={currentSearch}
                onChange={(e) => setParam('search', e.target.value)}
              />
              {currentSearch && (
                <button onClick={() => setParam('search', '')}><X size={14} /></button>
              )}
            </div>

            <div className="stories-filters__types">
              {POST_TYPES.map((type) => (
                <button
                  key={type || 'all'}
                  className={`stories-type-btn ${currentType === type ? 'active' : ''}`}
                  onClick={() => setParam('postType', type)}
                >
                  {type ? `${postTypeIcons[type]} ${postTypeLabels[type]}` : 'All'}
                </button>
              ))}
            </div>

            {hasFilters && (
              <button className="stories-clear-btn" onClick={clearFilters}>
                <X size={13} /> Clear filters
              </button>
            )}
          </div>

          {/* Results */}
          {loading ? (
            <div className="stories-grid">
              {[...Array(9)].map((_, i) => (
                <div key={i} className="post-skeleton" style={{ borderRadius: 16, overflow: 'hidden', background: 'white' }}>
                  <div className="skeleton" style={{ height: 220 }} />
                  <div style={{ padding: '20px 22px', display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <div className="skeleton" style={{ height: 13, width: '35%' }} />
                    <div className="skeleton" style={{ height: 20 }} />
                    <div className="skeleton" style={{ height: 20, width: '75%' }} />
                  </div>
                </div>
              ))}
            </div>
          ) : posts.length === 0 ? (
            <div className="stories-empty">
              <span>🌍</span>
              <h3>No stories found</h3>
              <p>Try adjusting your filters or search terms.</p>
              <button className="stories-clear-btn" onClick={clearFilters}>Clear all filters</button>
            </div>
          ) : (
            <div className="stories-grid">
              {posts.map((post) => (
                <PostCard key={post._id} post={post} />
              ))}
            </div>
          )}

          {/* Pagination */}
          {pagination.pages > 1 && (
            <div className="stories-pagination">
              {currentPage > 1 && (
                <button
                  className="stories-page-btn stories-page-btn--prev"
                  onClick={() => setParam('page', currentPage - 1)}
                >
                  ← Previous
                </button>
              )}
              {[...Array(pagination.pages)].map((_, i) => (
                <button
                  key={i}
                  className={`stories-page-btn ${currentPage === i + 1 ? 'active' : ''}`}
                  onClick={() => setParam('page', i + 1)}
                >
                  {i + 1}
                </button>
              ))}
              {currentPage < pagination.pages && (
                <button
                  className="stories-page-btn stories-page-btn--next"
                  onClick={() => setParam('page', currentPage + 1)}
                >
                  Next →
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
