// ─── DestinationDetail.jsx ─────────────────────────────────────────────────
import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { MapPin, ArrowLeft, Globe, Clock } from 'lucide-react';
import SEOHead from '../../components/ui/SEOHead';
import PostCard from '../../components/blog/PostCard';
import api from '../../utils/api';

export function DestinationDetail() {
  const { slug } = useParams();
  const [destination, setDestination] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const [destRes, postsRes] = await Promise.all([
          api.get(`/destinations/${slug}`),
          api.get(`/posts?destination_slug=${slug}&limit=9&sort=-publishedAt`),
        ]);
        setDestination(destRes.data.destination);
        // Posts by destination id
        const dest = destRes.data.destination;
        const postsById = await api.get(`/posts?destination=${dest._id}&limit=9`);
        setPosts(postsById.data.posts);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [slug]);

  if (loading) return <div style={{ paddingTop: 'var(--nav-height)', minHeight: '60vh' }} />;
  if (!destination) return (
    <div style={{ paddingTop: 'calc(var(--nav-height) + 80px)', textAlign: 'center' }}>
      <h2>Destination not found</h2>
      <Link to="/destinations">← Back to Destinations</Link>
    </div>
  );

  return (
    <>
      <SEOHead
        title={`${destination.name}, ${destination.country}`}
        description={destination.description}
        image={destination.coverImage?.url}
        url={`/destinations/${destination.slug}`}
      />

      <div style={{ paddingTop: 'var(--nav-height)' }}>
        {/* Hero */}
        <div style={{ position: 'relative', height: '50vh', minHeight: 300, overflow: 'hidden' }}>
          {destination.coverImage?.url ? (
            <img src={destination.coverImage.url} alt={destination.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          ) : (
            <div style={{ width: '100%', height: '100%', background: 'linear-gradient(135deg, var(--terracotta-dark), var(--bark))' }} />
          )}
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(28,20,16,0.9) 0%, rgba(28,20,16,0.3) 100%)' }} />
          <div className="container" style={{ position: 'relative', zIndex: 2, height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', paddingBottom: 40 }}>
            <Link to="/destinations" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'rgba(255,255,255,0.6)', fontSize: '0.82rem', fontWeight: 600, marginBottom: 16, textDecoration: 'none' }}>
              <ArrowLeft size={15} /> All Destinations
            </Link>
            <p style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--terracotta-light)', marginBottom: 8 }}>
              {destination.continent}
            </p>
            <h1 style={{ fontSize: 'clamp(2rem, 5vw, 3rem)', fontWeight: 800, color: 'white', marginBottom: 8 }}>
              {destination.name}
            </h1>
            <p style={{ color: 'rgba(255,255,255,0.65)', fontSize: '1rem' }}>{destination.country}</p>
          </div>
        </div>

        {/* Info strip */}
        <div style={{ background: 'var(--sand)', borderBottom: '1px solid var(--sand-dark)', padding: '20px 0' }}>
          <div className="container" style={{ display: 'flex', gap: 40, flexWrap: 'wrap' }}>
            {destination.currency && <div><label style={{ fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 700, color: 'var(--warm-gray-light)' }}>Currency</label><p style={{ fontWeight: 600, color: 'var(--charcoal)' }}>{destination.currency}</p></div>}
            {destination.language && <div><label style={{ fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 700, color: 'var(--warm-gray-light)' }}>Language</label><p style={{ fontWeight: 600, color: 'var(--charcoal)' }}>{destination.language}</p></div>}
            {destination.bestTimeToVisit && <div><label style={{ fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 700, color: 'var(--warm-gray-light)' }}>Best Time</label><p style={{ fontWeight: 600, color: 'var(--charcoal)' }}>{destination.bestTimeToVisit}</p></div>}
          </div>
        </div>

        {/* Description */}
        {destination.description && (
          <div className="container" style={{ padding: '48px 24px 0' }}>
            <p style={{ fontSize: '1.1rem', color: 'var(--warm-gray)', lineHeight: 1.75, maxWidth: 700 }}>{destination.description}</p>
          </div>
        )}

        {/* Posts */}
        <section className="section">
          <div className="container">
            <h2 style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--charcoal)', marginBottom: 32 }}>
              Stories from {destination.name}
            </h2>
            {posts.length === 0 ? (
              <p style={{ color: 'var(--warm-gray)' }}>No stories yet for this destination.</p>
            ) : (
              <div className="posts-grid">
                {posts.map(p => <PostCard key={p._id} post={p} />)}
              </div>
            )}
          </div>
        </section>
      </div>
    </>
  );
}

export default DestinationDetail;
