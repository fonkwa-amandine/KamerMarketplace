import { useParams, Link, useNavigate } from 'react-router-dom';
import { listings } from '../../data/mockData';
import ProductCard from '../../components/ProductCard/ProductCard';
import './ProductDetail.css';

function formatPrice(price) {
  return new Intl.NumberFormat('fr-CM').format(price) + ' FCFA';
}

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const listing = listings.find((l) => l.id === Number(id));
  const related = listings.filter((l) => l.id !== Number(id) && l.category === listing?.category).slice(0, 4);

  if (!listing) {
    return (
      <main className="not-found container">
        <span>😕</span>
        <h2>Annonce introuvable</h2>
        <p>Cette annonce n'existe pas ou a été supprimée.</p>
        <button className="btn-primary" onClick={() => navigate('/annonces')}>Retour aux annonces</button>
      </main>
    );
  }

  return (
    <main className="detail-page">
      <div className="container">
        {/* Breadcrumb */}
        <nav className="detail-breadcrumb" aria-label="Fil d'Ariane">
          <Link to="/">Accueil</Link>
          <span>›</span>
          <Link to="/annonces">Annonces</Link>
          <span>›</span>
          <Link to={`/annonces?categorie=${encodeURIComponent(listing.category)}`}>{listing.category}</Link>
          <span>›</span>
          <span>{listing.title}</span>
        </nav>

        <div className="detail-layout">
          {/* Left — image + description */}
          <div className="detail-main">
            <div className="detail-img-wrap">
              <img
                src={listing.image}
                alt={listing.title}
                onError={(e) => { e.target.src = 'https://via.placeholder.com/800x600?text=Image+non+disponible'; }}
              />
              {listing.featured && <span className="detail-featured-badge">⭐ Annonce vedette</span>}
            </div>

            <div className="detail-info-card">
              <h1 className="detail-title">{listing.title}</h1>

              <div className="detail-tags">
                <span className="badge badge-teal">{listing.category}</span>
                <span className="badge" style={{ background: 'var(--gray-100)', color: 'var(--gray-600)' }}>
                  {listing.condition}
                </span>
                <span className="detail-posted">Publié il y a {listing.postedAt}</span>
              </div>

              <p className="detail-price">{formatPrice(listing.price)}</p>

              <div className="detail-location">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
                  <circle cx="12" cy="10" r="3"/>
                </svg>
                {listing.city}, Cameroun
              </div>

              <hr className="detail-divider" />

              <h2 className="detail-section-title">Description</h2>
              <p className="detail-description">{listing.description}</p>
            </div>
          </div>

          {/* Right — seller + contact */}
          <aside className="detail-sidebar">
            {/* Price card */}
            <div className="detail-price-card">
              <p className="detail-price-card__price">{formatPrice(listing.price)}</p>
              <a
                href={`tel:${listing.phone}`}
                className="detail-price-card__btn detail-price-card__btn--primary"
              >
                📞 Appeler le vendeur
              </a>
              <a
                href={`https://wa.me/${listing.phone.replace(/\s+/g, '')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="detail-price-card__btn detail-price-card__btn--whatsapp"
              >
                💬 WhatsApp
              </a>
              <button
                className="detail-price-card__btn detail-price-card__btn--outline"
                onClick={() => navigator.clipboard?.writeText(window.location.href)}
              >
                🔗 Partager l'annonce
              </button>
            </div>

            {/* Seller card */}
            <div className="detail-seller-card">
              <h3>À propos du vendeur</h3>
              <div className="detail-seller-info">
                <div className="detail-seller-avatar" aria-hidden="true">
                  {listing.seller.charAt(0)}
                </div>
                <div>
                  <p className="detail-seller-name">{listing.seller}</p>
                  <p className="detail-seller-since">Membre depuis {listing.sellerJoined}</p>
                </div>
              </div>
              <div className="detail-seller-stats">
                <div className="detail-seller-stat">
                  <strong>{'⭐'.repeat(Math.round(listing.sellerRating))} {listing.sellerRating}</strong>
                  <span>Note</span>
                </div>
                <div className="detail-seller-stat">
                  <strong>{listing.sellerSales}</strong>
                  <span>Ventes</span>
                </div>
              </div>
            </div>

            {/* Safety tips */}
            <div className="detail-safety-card">
              <h4>🛡️ Conseils de sécurité</h4>
              <ul>
                <li>Rencontrez le vendeur dans un lieu public</li>
                <li>Vérifiez l'article avant de payer</li>
                <li>Ne payez jamais avant d'avoir vu l'article</li>
                <li>Méfiez-vous des prix trop bas</li>
              </ul>
            </div>
          </aside>
        </div>

        {/* Related listings */}
        {related.length > 0 && (
          <section className="detail-related">
            <h2 className="section-title">Annonces similaires</h2>
            <p className="section-subtitle">Dans la même catégorie</p>
            <div className="detail-related-grid">
              {related.map((l) => <ProductCard key={l.id} listing={l} />)}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
