import { Link } from 'react-router-dom';
import './ProductCard.css';

function formatPrice(price) {
  return new Intl.NumberFormat('fr-CM').format(price) + ' FCFA';
}

export default function ProductCard({ listing }) {
  return (
    <Link to={`/annonces/${listing.id}`} className="product-card" aria-label={listing.title}>
      <div className="product-card__img-wrap">
        <img
          src={listing.image}
          alt={listing.title}
          loading="lazy"
          onError={(e) => { e.target.src = 'https://via.placeholder.com/400x300?text=Image+non+disponible'; }}
        />
        <span className="product-card__condition">{listing.condition}</span>
        {listing.featured && <span className="product-card__featured">Vedette</span>}
      </div>

      <div className="product-card__body">
        <p className="product-card__price">{formatPrice(listing.price)}</p>
        <h3 className="product-card__title">{listing.title}</h3>
        <div className="product-card__meta">
          <span className="product-card__location">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
              <circle cx="12" cy="10" r="3"/>
            </svg>
            {listing.city}
          </span>
          <span className="product-card__time">{listing.postedAt}</span>
        </div>
      </div>
    </Link>
  );
}
