import { Link } from 'react-router-dom';
import './Footer.css';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer__inner container">
        <div className="footer__brand">
          <Link to="/" className="footer__logo">
            <span>Kamer</span><span className="footer__logo-light">Market</span>
          </Link>
          <p>Le marché de seconde main du Cameroun. Achetez et vendez facilement partout au pays.</p>
        </div>

        <div className="footer__col">
          <h4>Navigation</h4>
          <Link to="/">Accueil</Link>
          <Link to="/annonces">Toutes les annonces</Link>
          <Link to="/publier">Déposer une annonce</Link>
        </div>

        <div className="footer__col">
          <h4>Compte</h4>
          <Link to="/connexion">Connexion</Link>
          <Link to="/inscription">Créer un compte</Link>
        </div>

        <div className="footer__col">
          <h4>Villes populaires</h4>
          <Link to="/annonces?ville=Douala">Douala</Link>
          <Link to="/annonces?ville=Yaoundé">Yaoundé</Link>
          <Link to="/annonces?ville=Bamenda">Bamenda</Link>
          <Link to="/annonces?ville=Bafoussam">Bafoussam</Link>
        </div>
      </div>

      <div className="footer__bottom container">
        <p>© {new Date().getFullYear()} KamerMarket. Tous droits réservés.</p>
        <p>Fait avec ❤️ au Cameroun 🇨🇲</p>
      </div>
    </footer>
  );
}
