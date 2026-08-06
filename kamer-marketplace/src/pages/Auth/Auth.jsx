import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import './Auth.css';

export default function Auth() {
  const location = useLocation();
  const navigate = useNavigate();
  const isRegister = location.pathname === '/inscription';

  const [form, setForm] = useState({ name: '', phone: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);

  function update(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: '' }));
  }

  function validate() {
    const e = {};
    if (isRegister && !form.name.trim()) e.name = 'Le prénom est obligatoire.';
    if (!form.phone.trim()) {
      e.phone = 'Le numéro de téléphone est obligatoire.';
    } else if (!/^(\+237|237)?[6][0-9]{8}$/.test(form.phone.replace(/\s/g, ''))) {
      e.phone = 'Numéro camerounais invalide (ex: +237 6XX XXX XXX).';
    }
    if (!form.password) {
      e.password = 'Le mot de passe est obligatoire.';
    } else if (form.password.length < 6) {
      e.password = 'Le mot de passe doit faire au moins 6 caractères.';
    }
    if (isRegister && form.password !== form.confirm) {
      e.confirm = 'Les mots de passe ne correspondent pas.';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (validate()) setSubmitted(true);
  }

  if (submitted) {
    return (
      <main className="auth-page">
        <div className="auth-card auth-success">
          <div className="auth-success__icon">{isRegister ? '🎉' : '👋'}</div>
          <h2>{isRegister ? 'Compte créé !' : 'Bienvenue !'}</h2>
          <p>
            {isRegister
              ? `Bienvenue sur KamerMarket, ${form.name} ! Vous pouvez maintenant déposer vos annonces.`
              : 'Vous êtes connecté avec succès.'}
          </p>
          <button className="btn-primary" onClick={() => navigate('/')}>Aller à l'accueil</button>
        </div>
      </main>
    );
  }

  return (
    <main className="auth-page">
      <div className="auth-card">
        {/* Logo */}
        <Link to="/" className="auth-logo">
          <span>Kamer</span><span className="auth-logo__light">Market</span>
        </Link>

        <h1 className="auth-title">
          {isRegister ? 'Créer un compte' : 'Se connecter'}
        </h1>
        <p className="auth-subtitle">
          {isRegister
            ? 'Rejoignez des milliers de vendeurs au Cameroun'
            : 'Accédez à votre espace vendeur'}
        </p>

        <form onSubmit={handleSubmit} noValidate className="auth-form">
          {isRegister && (
            <div className="auth-field">
              <label htmlFor="name">Prénom</label>
              <input
                id="name"
                type="text"
                placeholder="Ex: Jean-Pierre"
                value={form.name}
                onChange={(e) => update('name', e.target.value)}
                autoComplete="given-name"
              />
              {errors.name && <span className="field-error">{errors.name}</span>}
            </div>
          )}

          <div className="auth-field">
            <label htmlFor="phone">Numéro de téléphone</label>
            <input
              id="phone"
              type="tel"
              placeholder="+237 6XX XXX XXX"
              value={form.phone}
              onChange={(e) => update('phone', e.target.value)}
              autoComplete="tel"
            />
            {errors.phone && <span className="field-error">{errors.phone}</span>}
          </div>

          <div className="auth-field">
            <label htmlFor="password">Mot de passe</label>
            <input
              id="password"
              type="password"
              placeholder="Au moins 6 caractères"
              value={form.password}
              onChange={(e) => update('password', e.target.value)}
              autoComplete={isRegister ? 'new-password' : 'current-password'}
            />
            {errors.password && <span className="field-error">{errors.password}</span>}
          </div>

          {isRegister && (
            <div className="auth-field">
              <label htmlFor="confirm">Confirmer le mot de passe</label>
              <input
                id="confirm"
                type="password"
                placeholder="Répétez votre mot de passe"
                value={form.confirm}
                onChange={(e) => update('confirm', e.target.value)}
                autoComplete="new-password"
              />
              {errors.confirm && <span className="field-error">{errors.confirm}</span>}
            </div>
          )}

          <button type="submit" className="auth-submit">
            {isRegister ? 'Créer mon compte' : 'Se connecter'}
          </button>
        </form>

        <div className="auth-divider"><span>ou</span></div>

        <p className="auth-switch">
          {isRegister ? (
            <>Déjà un compte ? <Link to="/connexion">Se connecter</Link></>
          ) : (
            <>Pas encore de compte ? <Link to="/inscription">S'inscrire gratuitement</Link></>
          )}
        </p>

        {!isRegister && (
          <p className="auth-forgot">
            <Link to="#">Mot de passe oublié ?</Link>
          </p>
        )}
      </div>
    </main>
  );
}
