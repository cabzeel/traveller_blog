import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin, TrendingUp, Compass } from 'lucide-react';
import SEOHead from '../../components/ui/SEOHead';
import PostCard from '../../components/blog/PostCard';
import api from '../../utils/api';
import { postTypeLabels, postTypeIcons } from '../../utils/helpers';
import './Home.css';

const POST_TYPES = [
  'travel-story', 'weather-guide', 'places-to-chill',
  'places-to-stay', 'things-to-do', 'food-and-drink', 'travel-tips'
];

export default function Home() {
  const [featured, setFeatured] = useState([]);
  const [latest, setLatest] = useState([]);
  const [destinations, setDestinations] = useState([]);
  const [loading, setLoading] = useState(true);
  const heroRef = useRef(null);
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [featuredRes, latestRes, destRes] = await Promise.all([
          api.get('/posts/featured'),
          api.get('/posts?limit=6&sort=-publishedAt'),
          api.get('/destinations?featured=true&limit=6'),
        ]);
        setFeatured(featuredRes.data.posts);
        setLatest(latestRes.data.posts);
        setDestinations(destRes.data.destinations);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const heroPost = featured[0];
  const secondaryFeatured = featured.slice(1, 3);

  return (
    <>
      <SEOHead />

      {/* ── Hero ── */}
      <section className="hero" ref={heroRef}>
        <div
          className="hero__bg"
          style={{ transform: `translateY(${scrollY * 0.35}px)` }}
        >
          {heroPost ? (
            <img src={heroPost.coverImage?.url} alt={heroPost.title} />
          ) : (
            <div className="hero__bg-placeholder" />
          )}
          <div className="hero__overlay" />
        </div>

        <div className="hero__content container">
          <div className="hero__eyebrow animate-fadeIn">
            <span className="hero__eyebrow-dot" />
            traveller-paradise Blog
            <span className="hero__eyebrow-dot" />
          </div>

          <h1 className="hero__title animate-inkBlot delay-1">
            The world is a book.<br />
            <em>Let's read it together.</em>
          </h1>

          <p className="hero__subtitle animate-fadeIn delay-2">
            Real stories from real places — beaches, mountain huts, hidden cafés,
            monsoon seasons, and everything in between.
          </p>

          <div className="hero__actions animate-fadeIn delay-3">
            <Link to="/stories" className="hero__btn hero__btn--primary">
              Read Stories <ArrowRight size={16} />
            </Link>
            <Link to="/destinations" className="hero__btn hero__btn--ghost">
              Explore Destinations
            </Link>
          </div>

          {heroPost && (
            <div className="hero__featured-card animate-fadeIn delay-4">
              <span className="hero__featured-label">Latest Feature</span>
              <Link to={`/stories/${heroPost.slug}`} className="hero__featured-link">
                <MapPin size={13} />
                {heroPost.destination?.name && `${heroPost.destination.name} · `}
                {heroPost.title}
                <ArrowRight size={14} />
              </Link>
            </div>
          )}
        </div>

        <div className="hero__scroll-hint">
          <div className="hero__scroll-line" />
          <span>Scroll</span>
        </div>
      </section>

      {/* ── Category Strips ── */}
      <section className="categories-strip">
        <div className="container">
          <div className="categories-strip__grid">
            {POST_TYPES.map((type) => (
              <Link
                key={type}
                to={`/category/${type}`}
                className="category-pill"
              >
                <span className="category-pill__icon">{postTypeIcons[type]}</span>
                <span>{postTypeLabels[type]}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── Featured Grid ── */}
      {secondaryFeatured.length > 0 && (
        <section className="section">
          <div className="container">
            <div className="section__header">
              <div>
                <p className="section__label"><TrendingUp size={14} /> Featured</p>
                <h2 className="section__title">Stories Worth Reading</h2>
              </div>
              <Link to="/stories?featured=true" className="section__see-all">
                See all <ArrowRight size={14} />
              </Link>
            </div>

            <div className="featured-grid">
              {heroPost && (
                <div className="featured-grid__main">
                  <PostCard post={heroPost} variant="featured" />
                </div>
              )}
              <div className="featured-grid__side">
                {secondaryFeatured.map((post) => (
                  <PostCard key={post._id} post={post} variant="featured" />
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ── Latest Posts ── */}
      <section className="section section--sand">
        <div className="container">
          <div className="section__header">
            <div>
              <p className="section__label"><Compass size={14} /> Latest</p>
              <h2 className="section__title">Fresh from the Road</h2>
            </div>
            <Link to="/stories" className="section__see-all">
              All stories <ArrowRight size={14} />
            </Link>
          </div>

          {loading ? (
            <div className="posts-grid">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="post-skeleton">
                  <div className="skeleton" style={{ height: 220 }} />
                  <div style={{ padding: '20px 22px', display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <div className="skeleton" style={{ height: 14, width: '40%' }} />
                    <div className="skeleton" style={{ height: 20 }} />
                    <div className="skeleton" style={{ height: 20, width: '80%' }} />
                    <div className="skeleton" style={{ height: 14, width: '60%' }} />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="posts-grid">
              {latest.map((post) => (
                <PostCard key={post._id} post={post} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ── Destinations ── */}
      {destinations.length > 0 && (
        <section className="section">
          <div className="container">
            <div className="section__header">
              <div>
                <p className="section__label"><MapPin size={14} /> Destinations</p>
                <h2 className="section__title">Places She's Called Home</h2>
              </div>
              <Link to="/destinations" className="section__see-all">
                Explore all <ArrowRight size={14} />
              </Link>
            </div>

            <div className="destinations-grid">
              {destinations.map((dest) => (
                <Link
                  key={dest._id}
                  to={`/destinations/${dest.slug}`}
                  className="destination-card"
                >
                  <div className="destination-card__img">
                    {dest.coverImage?.url ? (
                      <img src={dest.coverImage.url} alt={dest.name} loading="lazy" />
                    ) : (
                      <div className="destination-card__placeholder" />
                    )}
                    <div className="destination-card__overlay" />
                  </div>
                  <div className="destination-card__body">
                    <h3>{dest.name}</h3>
                    <p>{dest.country} · {dest.continent}</p>
                    {dest.postCount > 0 && (
                      <span>{dest.postCount} {dest.postCount === 1 ? 'story' : 'stories'}</span>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── Quote / Manifesto ── */}
      <section className="manifesto">
        <div className="container--narrow">
          <div className="manifesto__inner">
            <span className="manifesto__ornament">✦</span>
            <blockquote className="manifesto__quote">
              "Travelling is not about finding yourself — it's about building yourself, one border crossing at a time."
            </blockquote>
            <cite className="manifesto__cite">— The traveller-paradise Chronicles</cite>
          </div>
        </div>
      </section>
    </>
  );
}
