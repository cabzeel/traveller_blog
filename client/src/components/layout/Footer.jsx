import { Link } from 'react-router-dom';
import { Instagram, Twitter, Youtube, Mail } from 'lucide-react';
import './Footer.css';

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="footer__top">
        <div className="container">
          <div className="footer__grid">
            {/* Brand */}
            <div className="footer__brand">
              <Link to="/" className="footer__logo">
                <span>✦</span> traveller-paradise
              </Link>
              <p className="footer__tagline">
                Documenting the world one sunrise at a time. Real stories from real places — no filters, just adventures.
              </p>
              <div className="footer__socials">
                <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" aria-label="Instagram">
                  <Instagram size={18} />
                </a>
                <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" aria-label="Twitter">
                  <Twitter size={18} />
                </a>
                <a href="https://youtube.com" target="_blank" rel="noopener noreferrer" aria-label="YouTube">
                  <Youtube size={18} />
                </a>
                <a href="mailto:hello@traveller-paradise.blog" aria-label="Email">
                  <Mail size={18} />
                </a>
              </div>
            </div>

            {/* Explore */}
            <div className="footer__col">
              <h4>Explore</h4>
              <ul>
                <li><Link to="/stories">All Stories</Link></li>
                <li><Link to="/destinations">Destinations</Link></li>
                <li><Link to="/category/places-to-chill">Places to Chill</Link></li>
                <li><Link to="/category/places-to-stay">Where to Stay</Link></li>
                <li><Link to="/category/weather-guide">Weather Guides</Link></li>
              </ul>
            </div>

            {/* Discover */}
            <div className="footer__col">
              <h4>Discover</h4>
              <ul>
                <li><Link to="/category/things-to-do">Things to Do</Link></li>
                <li><Link to="/category/food-and-drink">Food & Drink</Link></li>
                <li><Link to="/category/travel-tips">Travel Tips</Link></li>
                <li><Link to="/about">About Me</Link></li>
              </ul>
            </div>

            {/* Newsletter */}
            <div className="footer__newsletter">
              <h4>Stay in the loop</h4>
              <p>New stories in your inbox. No spam, just adventures.</p>
              <form className="footer__form" onSubmit={(e) => e.preventDefault()}>
                <input type="email" placeholder="your@email.com" aria-label="Email address" />
                <button type="submit">Subscribe</button>
              </form>
            </div>
          </div>
        </div>
      </div>

      <div className="footer__bottom">
        <div className="container">
          <p>© {year} traveller-paradise. Made with love and too many passport stamps.</p>
          <div className="footer__bottom-links">
            <Link to="/privacy">Privacy</Link>
            <Link to="/admin/login">Admin</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
