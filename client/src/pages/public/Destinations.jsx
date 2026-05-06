import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { MapPin } from 'lucide-react';
import SEOHead from '../../components/ui/SEOHead';
import api from '../../utils/api';
import './Destinations.css';

const CONTINENTS = ['', 'Africa', 'Asia', 'Europe', 'North America', 'South America', 'Oceania'];

export default function Destinations() {
  const [destinations, setDestinations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [continent, setContinent] = useState('');

  useEffect(() => {
    const fetch = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams({ limit: 100 });
        if (continent) params.set('continent', continent);
        const { data } = await api.get(`/destinations?${params}`);
        setDestinations(data.destinations);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [continent]);

  return (
    <>
      <SEOHead
        title="Destinations"
        description="All the countries and cities explored on traveller-paradise. Filter by continent."
        url="/destinations"
      />

      <div className="destinations-page">
        <div className="destinations-hero">
          <div className="container">
            <p className="destinations-hero__label">Destinations</p>
            <h1>Places she's <em>called home.</em></h1>
            <p className="destinations-hero__sub">From tropical islands to mountain villages — explore them all.</p>
          </div>
        </div>

        <div className="container">
          {/* Continent filter */}
          <div className="destinations-continents">
            {CONTINENTS.map((c) => (
              <button
                key={c || 'all'}
                className={`destinations-continent-btn ${continent === c ? 'active' : ''}`}
                onClick={() => setContinent(c)}
              >
                {c || 'All Continents'}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="destinations-grid-full">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="skeleton" style={{ height: 280, borderRadius: 16 }} />
              ))}
            </div>
          ) : destinations.length === 0 ? (
            <div className="destinations-empty">
              <MapPin size={32} />
              <p>No destinations found for this region yet.</p>
            </div>
          ) : (
            <div className="destinations-grid-full">
              {destinations.map((dest) => (
                <Link key={dest._id} to={`/destinations/${dest.slug}`} className="dest-full-card">
                  <div className="dest-full-card__img">
                    {dest.coverImage?.url ? (
                      <img src={dest.coverImage.url} alt={dest.name} loading="lazy" />
                    ) : (
                      <div className="dest-full-card__placeholder" />
                    )}
                    <div className="dest-full-card__overlay" />
                  </div>
                  <div className="dest-full-card__body">
                    <p className="dest-full-card__continent">{dest.continent}</p>
                    <h3>{dest.name}</h3>
                    <p className="dest-full-card__country">{dest.country}</p>
                    {dest.bestTimeToVisit && (
                      <p className="dest-full-card__time">Best: {dest.bestTimeToVisit}</p>
                    )}
                    <span className="dest-full-card__count">
                      {dest.postCount || 0} {dest.postCount === 1 ? 'story' : 'stories'}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
