import { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, X, Search, ChevronDown } from 'lucide-react';
import useAuthStore from '../../context/authStore';
import './Navbar.css';

const NAV_LINKS = [
  { label: 'Stories', to: '/stories' },
  {
    label: 'Explore',
    children: [
      { label: '🌿 Places to Chill', to: '/category/places-to-chill' },
      { label: '🏨 Where to Stay', to: '/category/places-to-stay' },
      { label: '🗺️ Things to Do', to: '/category/things-to-do' },
      { label: '🌤️ Weather Guides', to: '/category/weather-guide' },
      { label: '🍜 Food & Drink', to: '/category/food-and-drink' },
    ]
  },
  { label: 'Destinations', to: '/destinations' },
  { label: 'About', to: '/about' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeDropdown, setActiveDropdown] = useState(null);
  const location = useLocation();
  const { isAuthenticated } = useAuthStore();
  const searchRef = useRef(null);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setSearchOpen(false);
    setActiveDropdown(null);
  }, [location]);

  useEffect(() => {
    if (searchOpen) searchRef.current?.focus();
  }, [searchOpen]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setActiveDropdown(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      window.location.href = `/stories?search=${encodeURIComponent(searchQuery)}`;
    }
  };

  const isHeroPage = ['/', '/about'].includes(location.pathname);

  return (
    <>
      <nav className={`navbar ${scrolled ? 'navbar--scrolled' : ''} ${isHeroPage && !scrolled ? 'navbar--transparent' : ''}`}>
        <div className="navbar__inner">
          {/* Logo */}
          <Link to="/" className="navbar__logo">
            <span className="navbar__logo-icon">✦</span>
            <span className="navbar__logo-text">traveller-paradise</span>
          </Link>

          {/* Desktop Nav */}
          <ul className="navbar__links" ref={dropdownRef}>
            {NAV_LINKS.map((link) =>
              link.children ? (
                <li key={link.label} className="navbar__item navbar__item--dropdown">
                  <button
                    className={`navbar__link navbar__link--dropdown ${activeDropdown === link.label ? 'active' : ''}`}
                    onClick={() => setActiveDropdown(activeDropdown === link.label ? null : link.label)}
                    aria-expanded={activeDropdown === link.label}
                  >
                    {link.label}
                    <ChevronDown size={14} className={`navbar__chevron ${activeDropdown === link.label ? 'rotated' : ''}`} />
                  </button>
                  {activeDropdown === link.label && (
                    <div className="navbar__dropdown animate-scaleIn">
                      {link.children.map((child) => (
                        <Link key={child.to} to={child.to} className="navbar__dropdown-item">
                          {child.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </li>
              ) : (
                <li key={link.label} className="navbar__item">
                  <NavLink
                    to={link.to}
                    className={({ isActive }) => `navbar__link ${isActive ? 'navbar__link--active' : ''}`}
                  >
                    {link.label}
                  </NavLink>
                </li>
              )
            )}
          </ul>

          {/* Right actions */}
          <div className="navbar__actions">
            {searchOpen ? (
              <form className="navbar__search-form animate-fadeIn" onSubmit={handleSearch}>
                <input
                  ref={searchRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search stories..."
                  className="navbar__search-input"
                />
                <button type="button" onClick={() => setSearchOpen(false)} className="navbar__icon-btn">
                  <X size={18} />
                </button>
              </form>
            ) : (
              <button className="navbar__icon-btn" onClick={() => setSearchOpen(true)} aria-label="Search">
                <Search size={18} />
              </button>
            )}

            {isAuthenticated() ? (
              <Link to="/admin" className="navbar__cta">Dashboard</Link>
            ) : null}

            <button
              className="navbar__mobile-toggle"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="mobile-menu animate-fadeIn">
          <div className="mobile-menu__inner">
            {NAV_LINKS.map((link) =>
              link.children ? (
                <div key={link.label} className="mobile-menu__group">
                  <span className="mobile-menu__group-label">{link.label}</span>
                  {link.children.map((child) => (
                    <Link key={child.to} to={child.to} className="mobile-menu__link mobile-menu__link--sub">
                      {child.label}
                    </Link>
                  ))}
                </div>
              ) : (
                <Link key={link.label} to={link.to} className="mobile-menu__link">
                  {link.label}
                </Link>
              )
            )}
            <form className="mobile-menu__search" onSubmit={handleSearch}>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search stories..."
              />
              <button type="submit"><Search size={16} /></button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
