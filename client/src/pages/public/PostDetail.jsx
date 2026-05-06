import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Clock, MapPin, Eye, Calendar, Tag, ArrowLeft, Share2 } from 'lucide-react';
import SEOHead from '../../components/ui/SEOHead';
import PostCard from '../../components/blog/PostCard';
import api from '../../utils/api';
import { formatDate, postTypeLabels, postTypeColors, postTypeIcons } from '../../utils/helpers';
import './PostDetail.css';

export default function PostDetail() {
  const { slug } = useParams();
  const [post, setPost] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    const fetchPost = async () => {
      setLoading(true);
      try {
        const { data } = await api.get(`/posts/${slug}`);
        setPost(data.post);
        setRelated(data.related);
      } catch (err) {
        setError(err.response?.data?.error || 'Post not found');
      } finally {
        setLoading(false);
      }
    };
    fetchPost();
  }, [slug]);

  const handleShare = async () => {
    if (navigator.share) {
      await navigator.share({ title: post.title, url: window.location.href });
    } else {
      await navigator.clipboard.writeText(window.location.href);
      alert('Link copied!');
    }
  };

  if (loading) return (
    <div className="post-detail-loading">
      <div className="skeleton" style={{ height: 480 }} />
      <div className="container--narrow" style={{ paddingTop: 48 }}>
        <div className="skeleton" style={{ height: 20, width: '40%', marginBottom: 16 }} />
        <div className="skeleton" style={{ height: 48, marginBottom: 12 }} />
        <div className="skeleton" style={{ height: 48, width: '70%', marginBottom: 32 }} />
        {[...Array(6)].map((_, i) => (
          <div key={i} className="skeleton" style={{ height: 16, marginBottom: 12, width: i % 3 === 0 ? '80%' : '100%' }} />
        ))}
      </div>
    </div>
  );

  if (error) return (
    <div className="post-detail-error container">
      <h2>Oops! {error}</h2>
      <Link to="/stories" className="btn-back"><ArrowLeft size={16} /> Back to Stories</Link>
    </div>
  );

  if (!post) return null;

  const typeColor = postTypeColors[post.postType] || '#C1502E';
  const typeLabel = postTypeLabels[post.postType] || '';
  const typeIcon = postTypeIcons[post.postType] || '✈️';

  return (
    <>
      <SEOHead
        title={post.seo?.metaTitle || post.title}
        description={post.seo?.metaDescription || post.excerpt}
        image={post.seo?.ogImage || post.coverImage?.url}
        url={`/stories/${post.slug}`}
        type="article"
        publishedAt={post.publishedAt}
        author={post.author?.name}
        tags={post.tags}
      />

      {/* Hero */}
      <div className="post-hero">
        <div className="post-hero__img">
          <img src={post.coverImage?.url} alt={post.coverImage?.alt || post.title} />
          <div className="post-hero__overlay" />
        </div>
        <div className="post-hero__content container--narrow">
          <Link to="/stories" className="post-hero__back">
            <ArrowLeft size={15} /> All Stories
          </Link>

          <div className="post-hero__badges">
            <span className="post-type-badge" style={{ '--type-color': typeColor }}>
              {typeIcon} {typeLabel}
            </span>
            {post.destination && (
              <span className="post-hero__location">
                <MapPin size={13} /> {post.destination.name}, {post.destination.country}
              </span>
            )}
          </div>

          <h1 className="post-hero__title">{post.title}</h1>
          <p className="post-hero__excerpt">{post.excerpt}</p>

          <div className="post-hero__meta">
            <div className="post-hero__author">
              <img src={post.author?.avatar || '/avatar-placeholder.jpg'} alt={post.author?.name} />
              <div>
                <strong>{post.author?.name}</strong>
                <span>{formatDate(post.publishedAt || post.createdAt)}</span>
              </div>
            </div>
            <div className="post-hero__stats">
              <span><Clock size={14} /> {post.readTime} min read</span>
              <span><Eye size={14} /> {post.views?.toLocaleString()} views</span>
              <button className="post-share-btn" onClick={handleShare}>
                <Share2 size={14} /> Share
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <article className="post-body">
        <div className="container--narrow">
          {/* Weather info */}
          {post.weather?.climate && (
            <div className="post-weather-box">
              <span className="post-weather-box__title">🌤️ Weather & Climate</span>
              <div className="post-weather-box__grid">
                {post.weather.climate && <div><label>Climate</label><span>{post.weather.climate}</span></div>}
                {post.weather.avgTemp && <div><label>Avg Temp</label><span>{post.weather.avgTemp}</span></div>}
                {post.weather.season && <div><label>Best Season</label><span style={{ textTransform: 'capitalize' }}>{post.weather.season}</span></div>}
              </div>
            </div>
          )}

          {/* Main content */}
          <div
            className="post-content"
            dangerouslySetInnerHTML={{ __html: post.content }}
          />

          {/* Tags */}
          {post.tags?.length > 0 && (
            <div className="post-tags">
              <Tag size={14} />
              {post.tags.map((tag) => (
                <Link key={tag} to={`/stories?tag=${tag}`} className="post-tag">
                  #{tag}
                </Link>
              ))}
            </div>
          )}

          {/* Author bio */}
          {post.author?.bio && (
            <div className="post-author-bio">
              <img src={post.author.avatar || '/avatar-placeholder.jpg'} alt={post.author.name} />
              <div>
                <strong>{post.author.name}</strong>
                <p>{post.author.bio}</p>
                <div className="post-author-socials">
                  {post.author.socialLinks?.instagram && (
                    <a href={post.author.socialLinks.instagram} target="_blank" rel="noopener noreferrer">Instagram</a>
                  )}
                  {post.author.socialLinks?.twitter && (
                    <a href={post.author.socialLinks.twitter} target="_blank" rel="noopener noreferrer">Twitter</a>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </article>

      {/* Related Posts */}
      {related.length > 0 && (
        <section className="post-related">
          <div className="container">
            <h2 className="post-related__title">You Might Also Like</h2>
            <div className="posts-grid">
              {related.map((p) => (
                <PostCard key={p._id} post={p} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
