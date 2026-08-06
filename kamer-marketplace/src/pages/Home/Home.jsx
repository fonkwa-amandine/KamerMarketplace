import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { categories, listings } from '../../data/mockData';
import CategoryChip from '../../components/CategoryChip/CategoryChip';
import ProductCard from '../../components/ProductCard/ProductCard';
import './Home.css';

export default function Home() {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchCity, setSearchCity] = useState('');
  const navigate = useNavigate();

  const featured = listings.filter((l) => l.featured);
  const recent = listings.slice(0, 8);

  function handleSearch(e) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set('q', searchQuery.trim());
    if (searchCity) params.set('ville', searchCity);
    navigate(`/annonces?${params.toString()}`);
  }

  return (
    <main className="home">
      {/* ── Hero ── */}
      <section className="hero">
        <div className="hero__overlay" />
        <div className="hero__content container">
          <h1 className="hero__title">
            Le marché de seconde main<br />
            <span>du Cameroun 🇨🇲</span>
          </h1>
          <p className="hero__subtitle">
            Achetez et vendez facilement à Douala, Yaoundé et partout au pays.
          </p>

          <form className="hero__search" onSubmit={handleSearch}>
            <input
              type="text"
              placeholder="Que recherchez-vous ?"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Rechercher un article"
            />
            <select
              value={searchCity}
              onChange={(e) => setSearchCity(e.target.value)}
              aria-label="Choisir une ville"
            >
              <option value="">Toutes les villes</option>
              {['Yaoundé','Douala','Bamenda','Bafoussam','Garoua','Maroua','Ngaoundéré','Bertoua','Limbe','Kribi'].map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <button type="submit">Rechercher</button>
          </form>

          <div className="hero__stats">
            <span>🛍️ <strong>2 400+</strong> annonces actives</span>
            <span>📍 <strong>10</strong> villes couvertes</span>
            <span>👥 <strong>1 800+</strong> vendeurs</span>
          </div>
        </div>
      </section>

      {/* ── Categories ── */}
      <section className="section container">
        <h2 className="section-title">Parcourir par catégorie</h2>
        <p className="section-subtitle">Trouvez exactement ce que vous cherchez</p>
        <div className="categories-grid">
          {categories.map((cat) => (
            <CategoryChip key={cat.id} category={cat} />
          ))}
        </div>
      </section>

      {/* ── Featured listings ── */}
      <section className="section container">
        <div className="section-header">
          <div>
            <h2 className="section-title">Annonces vedettes</h2>
            <p className="section-subtitle">Sélectionnées pour vous</p>
          </div>
          <a href="/annonces" className="section-link">Voir tout →</a>
        </div>
        <div className="listings-grid">
          {featured.map((listing) => (
            <ProductCard key={listing.id} listing={listing} />
          ))}
        </div>
      </section>

      {/* ── Recent listings ── */}
      <section className="section container">
        <div className="section-header">
          <div>
            <h2 className="section-title">Annonces récentes</h2>
            <p className="section-subtitle">Les dernières publications</p>
          </div>
          <a href="/annonces" className="section-link">Voir tout →</a>
        </div>
        <div className="listings-grid">
          {recent.map((listing) => (
            <ProductCard key={listing.id} listing={listing} />
          ))}
        </div>
      </section>

      {/* ── CTA Banner ── */}
      <section className="cta-banner">
        <div className="container">
          <div className="cta-banner__inner">
            <div>
              <h2>Vous avez quelque chose à vendre ?</h2>
              <p>Déposez votre annonce gratuitement en moins de 2 minutes.</p>
            </div>
            <a href="/publier" className="cta-banner__btn">
              + Déposer une annonce
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}
