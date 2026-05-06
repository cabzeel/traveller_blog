import { Link } from 'react-router-dom';
import { Instagram, Twitter, Youtube, ArrowRight } from 'lucide-react';
import SEOHead from '../../components/ui/SEOHead';
import './About.css';

export default function About() {
  return (
    <>
      <SEOHead
        title="About"
        description="The story behind traveller-paradise — a love letter to exploration, documenting the world one sunrise at a time."
        url="/about"
      />

      <div className="about-page">
        {/* Hero */}
        <div className="about-hero">
          <div className="about-hero__bg">
            <div className="about-hero__gradient" />
          </div>
          <div className="container about-hero__content">
            <span className="about-hero__label">About</span>
            <h1>One girl. <em>Every continent.</em></h1>
          </div>
        </div>

        {/* Intro section */}
        <section className="about-intro">
          <div className="container about-intro__grid">
            <div className="about-intro__img-wrap">
              <div className="about-intro__img-frame">
                <img src="/about-photo.jpg" alt="The wanderer" className="about-intro__img" />
              </div>
              <div className="about-intro__img-deco">
                <span>✦</span>
              </div>
            </div>
            <div className="about-intro__text">
              <p className="about-intro__eyebrow">Hey, I'm the wanderer.</p>
              <h2>I travel because staying still has never been an option.</h2>
              <p>
                What started as a solo weekend trip to Lisbon turned into a full-blown obsession with borders, 
                bus stations, and the thrill of arriving somewhere completely new with nothing but a backpack 
                and a vague plan.
              </p>
              <p>
                This blog is my attempt to document it all — the stunning sunsets and the delayed flights, 
                the best noodle bowls at 2am and the hostels where the WiFi never worked. 
                Real stories, real places, real recommendations.
              </p>
              <div className="about-intro__socials">
                <a href="https://instagram.com" target="_blank" rel="noopener noreferrer">
                  <Instagram size={20} />
                </a>
                <a href="https://twitter.com" target="_blank" rel="noopener noreferrer">
                  <Twitter size={20} />
                </a>
                <a href="https://youtube.com" target="_blank" rel="noopener noreferrer">
                  <Youtube size={20} />
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Stats */}
        <section className="about-stats">
          <div className="container">
            <div className="about-stats__grid">
              {[
                { number: '40+', label: 'Countries Visited' },
                { number: '200+', label: 'Stories Written' },
                { number: '6', label: 'Continents Explored' },
                { number: '∞', label: 'Sunsets Watched' },
              ].map(({ number, label }) => (
                <div key={label} className="about-stat">
                  <span className="about-stat__number">{number}</span>
                  <span className="about-stat__label">{label}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* What you'll find */}
        <section className="about-what">
          <div className="container">
            <h2 className="about-what__title">What you'll find here</h2>
            <div className="about-what__grid">
              {[
                { icon: '✈️', title: 'Travel Stories', desc: 'Personal narratives from every corner of the world. The good, the weird, the unforgettable.' },
                { icon: '🌤️', title: 'Weather Guides', desc: 'When to go, what to pack, and how to stay comfortable in any climate.' },
                { icon: '🌿', title: 'Places to Chill', desc: "The parks, beaches, rooftops, and hideaways you won't find in generic travel guides." },
                { icon: '🏨', title: 'Where to Stay', desc: 'From boutique guesthouses to budget hostels — honest, first-hand reviews.' },
                { icon: '🗺️', title: 'Things to Do', desc: 'Activities, experiences, and adventures that actually make a trip memorable.' },
                { icon: '🍜', title: 'Food & Drink', desc: 'Street food, local restaurants, and the meals that become the real souvenirs.' },
              ].map(({ icon, title, desc }) => (
                <div key={title} className="about-what-card">
                  <span className="about-what-card__icon">{icon}</span>
                  <h3>{title}</h3>
                  <p>{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="about-cta">
          <div className="container--narrow">
            <div className="about-cta__inner">
              <span className="about-cta__ornament">✦</span>
              <h2>Ready to get wandering?</h2>
              <p>Browse the stories, pick a destination, and start planning your next adventure.</p>
              <Link to="/stories" className="about-cta__btn">
                Read the stories <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
