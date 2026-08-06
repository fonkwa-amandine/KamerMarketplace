import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './Navbar.css';

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  function handleSearch(e) {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/annonces?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
    }
  }

  return (
    <header className="navbar">
      <div className="navbar__inner container">
        {/* Logo */}
        <Link to="/" className="navbar__logo">
          <span className="navbar__logo-kamer">Kamer</span>
          <span className="navbar__logo-market">Market</span>
        </Link>

        {/* Search bar (desktop) */}
        <form className="navbar__search" onSubmit={handleSearch}>
          <input
            type="text"
            placeholder="Rechercher un article..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Rechercher"
          />
          <button type="submit" aria-label="Lancer la recherche">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
          </button>
        </form>

        {/* Actions (desktop) */}
        <nav className="navbar__actions">
          <Link to="/annonces" className="navbar__link">Annonces</Link>
          <Link to="/connexion" className="navbar__link">Connexion</Link>
          <Link to="/publier" className="navbar__btn-post">
            + Déposer une annonce
          </Link>
        </nav>

        {/* Hamburger (mobile) */}
        <button
          className="navbar__hamburger"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Ouvrir le menu"
          aria-expanded={menuOpen}
        >
          <span></span><span></span><span></span>
        </button>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="navbar__mobile-menu">
          <form className="navbar__mobile-search" onSubmit={handleSearch}>
            <input
              type="text"
              placeholder="Rechercher un article..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Rechercher"
            />
            <button type="submit">Rechercher</button>
          </form>
          <Link to="/annonces" onClick={() => setMenuOpen(false)}>Annonces</Link>
          <Link to="/connexion" onClick={() => setMenuOpen(false)}>Connexion</Link>
          <Link to="/inscription" onClick={() => setMenuOpen(false)}>Créer un compte</Link>
          <Link to="/publier" className="navbar__mobile-post" onClick={() => setMenuOpen(false)}>
            + Déposer une annonce
          </Link>
        </div>
      )}
    </header>
  );
}
