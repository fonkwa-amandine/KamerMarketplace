import { Link } from 'react-router-dom';
import './CategoryChip.css';

export default function CategoryChip({ category, size = 'md' }) {
  return (
    <Link
      to={`/annonces?categorie=${encodeURIComponent(category.name)}`}
      className={`category-chip category-chip--${size}`}
      aria-label={`Catégorie ${category.name}`}
    >
      <span className="category-chip__icon">{category.icon}</span>
      <span className="category-chip__name">{category.name}</span>
      {category.count && (
        <span className="category-chip__count">{category.count}</span>
      )}
    </Link>
  );
}
