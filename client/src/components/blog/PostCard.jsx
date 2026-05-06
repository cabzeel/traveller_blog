import { Link } from 'react-router-dom';
import { Clock, MapPin, Eye } from 'lucide-react';
import { formatDateShort, postTypeLabels, postTypeColors } from '../../utils/helpers';
import './PostCard.css';

export default function PostCard({ post, variant = 'default' }) {
  if (!post) return null;

  const typeColor = postTypeColors[post.postType] || '#C1502E';
  const typeLabel = postTypeLabels[post.postType] || post.postType;

  if (variant === 'featured') {
    return (
      <Link to={`/stories/${post.slug}`} className="post-card post-card--featured">
        <div className="post-card__image-wrap">
          <img
            src={post.coverImage?.url || '/placeholder.jpg'}
            alt={post.coverImage?.alt || post.title}
            loading="lazy"
          />
          <div className="post-card__image-overlay" />
        </div>
        <div className="post-card__featured-body">
          <div className="post-card__meta">
            <span className="post-card__type" style={{ '--type-color': typeColor }}>
              {typeLabel}
            </span>
            {post.destination && (
              <span className="post-card__location">
                <MapPin size={12} /> {post.destination.name}, {post.destination.country}
              </span>
            )}
          </div>
          <h2 className="post-card__featured-title">{post.title}</h2>
          <p className="post-card__excerpt">{post.excerpt}</p>
          <div className="post-card__footer">
            <div className="post-card__author">
              <img src={post.author?.avatar || '/avatar-placeholder.jpg'} alt={post.author?.name} />
              <span>{post.author?.name}</span>
            </div>
            <div className="post-card__stats">
              <span><Clock size={12} /> {post.readTime} min</span>
              <span>{formatDateShort(post.publishedAt || post.createdAt)}</span>
            </div>
          </div>
        </div>
      </Link>
    );
  }

  if (variant === 'horizontal') {
    return (
      <Link to={`/stories/${post.slug}`} className="post-card post-card--horizontal">
        <div className="post-card__thumb">
          <img
            src={post.coverImage?.url || '/placeholder.jpg'}
            alt={post.coverImage?.alt || post.title}
            loading="lazy"
          />
        </div>
        <div className="post-card__body">
          <span className="post-card__type" style={{ '--type-color': typeColor }}>{typeLabel}</span>
          <h3 className="post-card__title">{post.title}</h3>
          <div className="post-card__stats">
            <span><Clock size={12} /> {post.readTime} min</span>
            {post.destination && <span><MapPin size={12} /> {post.destination.name}</span>}
          </div>
        </div>
      </Link>
    );
  }

  // Default card
  return (
    <Link to={`/stories/${post.slug}`} className="post-card post-card--default">
      <div className="post-card__image-wrap">
        <img
          src={post.coverImage?.url || '/placeholder.jpg'}
          alt={post.coverImage?.alt || post.title}
          loading="lazy"
        />
        <span className="post-card__type" style={{ '--type-color': typeColor }}>
          {typeLabel}
        </span>
      </div>
      <div className="post-card__body">
        {post.destination && (
          <p className="post-card__location">
            <MapPin size={12} />
            {post.destination.name}, {post.destination.country}
          </p>
        )}
        <h3 className="post-card__title">{post.title}</h3>
        <p className="post-card__excerpt">{post.excerpt}</p>
        <div className="post-card__footer">
          <div className="post-card__author">
            <img src={post.author?.avatar || '/avatar-placeholder.jpg'} alt={post.author?.name} />
            <span>{post.author?.name}</span>
          </div>
          <div className="post-card__stats">
            <span><Clock size={12} /> {post.readTime} min</span>
            <span><Eye size={12} /> {post.views?.toLocaleString()}</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
