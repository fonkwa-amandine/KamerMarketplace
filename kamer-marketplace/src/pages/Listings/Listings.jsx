import { useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { listings, categories, cities, conditions } from '../../data/mockData';
import ProductCard from '../../components/ProductCard/ProductCard';
import './Listings.css';

export default function Listings() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [filters, setFilters] = useState({
    q: searchParams.get('q') || '',
    categorie: searchParams.get('categorie') || '',
    ville: searchParams.get('ville') || '',
    condition: '',
    minPrice: '',
    maxPrice: '',
    sort: 'recent',
  });

  const [sidebarOpen, setSidebarOpen] = useState(false);

  function updateFilter(key, value) {
    setFilters((prev) => ({ ...prev, [key]: value }));
  }

  function resetFilters() {
    setFilters({ q: '', categorie: '', ville: '', condition: '', minPrice: '', maxPrice: '', sort: 'recent' });
    setSearchParams({});
  }

  const filtered = useMemo(() => {
    let result = [...listings];

    if (filters.q) {
      const q = filters.q.toLowerCase();
      result = result.filter(
        (l) => l.title.toLowerCase().includes(q) || l.description.toLowerCase().includes(q)
      );
    }
    if (filters.categorie) result = result.filter((l) => l.category === filters.categorie);
    if (filters.ville) result = result.filter((l) => l.city === filters.ville);
    if (filters.condition) result = result.filter((l) => l.condition === filters.condition);
    if (filters.minPrice) result = result.filter((l) => l.price >= Number(filters.minPrice));
    if (filters.maxPrice) result = result.filter((l) => l.price <= Number(filters.maxPrice));

    if (filters.sort === 'price-asc') result.sort((a, b) => a.price - b.price);
    else if (filters.sort === 'price-desc') result.sort((a, b) => b.price - a.price);

    return result;
  }, [filters]);

  const activeFilterCount = [
    filters.categorie, filters.ville, filters.condition, filters.minPrice, filters.maxPrice,
  ].filter(Boolean).length;

  return (
    <main className="listings-page">
      <div className="listings-page__header container">
        <div>
          <h1 className="section-title">Toutes les annonces</h1>
          <p className="section-subtitle">{filtered.length} résultat{filtered.length !== 1 ? 's' : ''} trouvé{filtered.length !== 1 ? 's' : ''}</p>
        </div>

        {/* Mobile filter toggle */}
        <button className="listings-page__filter-btn" onClick={() => setSidebarOpen(true)}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <line x1="4" y1="6" x2="20" y2="6"/><line x1="8" y1="12" x2="16" y2="12"/><line x1="12" y1="18" x2="12" y2="18"/>
          </svg>
          Filtres {activeFilterCount > 0 && <span className="listings-page__filter-badge">{activeFilterCount}</span>}
        </button>
      </div>

      <div className="listings-page__body container">
        {/* Sidebar */}
        <aside className={`listings-sidebar ${sidebarOpen ? 'listings-sidebar--open' : ''}`}>
          <div className="listings-sidebar__head">
            <h3>Filtres</h3>
            <div className="listings-sidebar__head-actions">
              {activeFilterCount > 0 && (
                <button className="listings-sidebar__reset" onClick={resetFilters}>Réinitialiser</button>
              )}
              <button className="listings-sidebar__close" onClick={() => setSidebarOpen(false)} aria-label="Fermer">✕</button>
            </div>
          </div>

          {/* Search */}
          <div className="filter-group">
            <label className="filter-label">Recherche</label>
            <input
              className="filter-input"
              type="text"
              placeholder="Mot-clé..."
              value={filters.q}
              onChange={(e) => updateFilter('q', e.target.value)}
            />
          </div>

          {/* Category */}
          <div className="filter-group">
            <label className="filter-label">Catégorie</label>
            <select className="filter-select" value={filters.categorie} onChange={(e) => updateFilter('categorie', e.target.value)}>
              <option value="">Toutes</option>
              {categories.map((c) => (
                <option key={c.id} value={c.name}>{c.icon} {c.name}</option>
              ))}
            </select>
          </div>

          {/* City */}
          <div className="filter-group">
            <label className="filter-label">Ville</label>
            <select className="filter-select" value={filters.ville} onChange={(e) => updateFilter('ville', e.target.value)}>
              <option value="">Toutes les villes</option>
              {cities.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          {/* Condition */}
          <div className="filter-group">
            <label className="filter-label">État</label>
            <select className="filter-select" value={filters.condition} onChange={(e) => updateFilter('condition', e.target.value)}>
              <option value="">Tous les états</option>
              {conditions.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          {/* Price range */}
          <div className="filter-group">
            <label className="filter-label">Prix (FCFA)</label>
            <div className="filter-price-row">
              <input
                className="filter-input"
                type="number"
                placeholder="Min"
                min={0}
                value={filters.minPrice}
                onChange={(e) => updateFilter('minPrice', e.target.value)}
              />
              <span className="filter-price-sep">—</span>
              <input
                className="filter-input"
                type="number"
                placeholder="Max"
                min={0}
                value={filters.maxPrice}
                onChange={(e) => updateFilter('maxPrice', e.target.value)}
              />
            </div>
          </div>

          <button className="listings-sidebar__apply" onClick={() => setSidebarOpen(false)}>
            Voir les résultats ({filtered.length})
          </button>
        </aside>

        {/* Overlay for mobile */}
        {sidebarOpen && <div className="listings-sidebar__overlay" onClick={() => setSidebarOpen(false)} />}

        {/* Results */}
        <section className="listings-results">
          {/* Sort bar */}
          <div className="listings-sort">
            <span>{filtered.length} annonce{filtered.length !== 1 ? 's' : ''}</span>
            <div className="listings-sort__right">
              <label htmlFor="sort">Trier par :</label>
              <select
                id="sort"
                value={filters.sort}
                onChange={(e) => updateFilter('sort', e.target.value)}
              >
                <option value="recent">Plus récentes</option>
                <option value="price-asc">Prix croissant</option>
                <option value="price-desc">Prix décroissant</option>
              </select>
            </div>
          </div>

          {/* Active filters chips */}
          {activeFilterCount > 0 && (
            <div className="listings-active-filters">
              {filters.categorie && (
                <span className="active-filter-chip">
                  {filters.categorie}
                  <button onClick={() => updateFilter('categorie', '')} aria-label="Retirer filtre catégorie">✕</button>
                </span>
              )}
              {filters.ville && (
                <span className="active-filter-chip">
                  📍 {filters.ville}
                  <button onClick={() => updateFilter('ville', '')} aria-label="Retirer filtre ville">✕</button>
                </span>
              )}
              {filters.condition && (
                <span className="active-filter-chip">
                  {filters.condition}
                  <button onClick={() => updateFilter('condition', '')} aria-label="Retirer filtre état">✕</button>
                </span>
              )}
              {(filters.minPrice || filters.maxPrice) && (
                <span className="active-filter-chip">
                  Prix: {filters.minPrice || '0'} — {filters.maxPrice || '∞'} FCFA
                  <button onClick={() => { updateFilter('minPrice', ''); updateFilter('maxPrice', ''); }} aria-label="Retirer filtre prix">✕</button>
                </span>
              )}
            </div>
          )}

          {/* Grid */}
          {filtered.length > 0 ? (
            <div className="listings-grid-main">
              {filtered.map((listing) => (
                <ProductCard key={listing.id} listing={listing} />
              ))}
            </div>
          ) : (
            <div className="listings-empty">
              <span>🔍</span>
              <h3>Aucune annonce trouvée</h3>
              <p>Essayez de modifier vos filtres ou votre recherche.</p>
              <button className="btn-primary" onClick={resetFilters}>Réinitialiser les filtres</button>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
