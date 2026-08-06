import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { categories, cities, conditions } from '../../data/mockData';
import './PostAd.css';

const STEPS = ['Catégorie', 'Détails', 'Photos', 'Contact'];

export default function PostAd() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({
    category: '',
    title: '',
    description: '',
    price: '',
    condition: '',
    city: '',
    phone: '',
    name: '',
    images: [],
  });
  const [errors, setErrors] = useState({});

  function update(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: '' }));
  }

  function validateStep() {
    const e = {};
    if (step === 0 && !form.category) e.category = 'Veuillez choisir une catégorie.';
    if (step === 1) {
      if (!form.title.trim()) e.title = 'Le titre est obligatoire.';
      else if (form.title.length < 5) e.title = 'Le titre doit faire au moins 5 caractères.';
      if (!form.description.trim()) e.description = 'La description est obligatoire.';
      else if (form.description.length < 20) e.description = 'La description doit faire au moins 20 caractères.';
      if (!form.price) e.price = 'Le prix est obligatoire.';
      else if (Number(form.price) < 0) e.price = 'Le prix doit être positif.';
      if (!form.condition) e.condition = "L'état est obligatoire.";
      if (!form.city) e.city = 'La ville est obligatoire.';
    }
    if (step === 3) {
      if (!form.name.trim()) e.name = 'Votre prénom est obligatoire.';
      if (!form.phone.trim()) e.phone = 'Le numéro de téléphone est obligatoire.';
      else if (!/^(\+237|237)?[6][0-9]{8}$/.test(form.phone.replace(/\s/g, '')))
        e.phone = 'Numéro camerounais invalide (ex: +237 6XX XXX XXX).';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function next() {
    if (validateStep()) setStep((s) => Math.min(s + 1, STEPS.length - 1));
  }

  function prev() {
    setStep((s) => Math.max(s - 1, 0));
  }

  function handleImageChange(e) {
    const files = Array.from(e.target.files).slice(0, 5);
    const previews = files.map((f) => URL.createObjectURL(f));
    update('images', previews);
  }

  function removeImage(idx) {
    update('images', form.images.filter((_, i) => i !== idx));
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!validateStep()) return;
    setSubmitted(true);
  }

  if (submitted) {
    return (
      <main className="post-ad container">
        <div className="post-ad-success">
          <div className="post-ad-success__icon">🎉</div>
          <h2>Annonce publiée avec succès !</h2>
          <p>Votre annonce a été soumise et sera visible après validation. Merci {form.name} !</p>
          <div className="post-ad-success__actions">
            <button className="btn-primary" onClick={() => navigate('/')}>Retour à l'accueil</button>
            <button className="btn-outline" onClick={() => { setSubmitted(false); setStep(0); setForm({ category: '', title: '', description: '', price: '', condition: '', city: '', phone: '', name: '', images: [] }); }}>
              Déposer une autre annonce
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="post-ad container">
      <div className="post-ad__header">
        <h1 className="section-title">Déposer une annonce</h1>
        <p className="section-subtitle">Gratuit · Rapide · Facile</p>
      </div>

      {/* Step indicator */}
      <div className="post-ad-steps" role="list">
        {STEPS.map((label, i) => (
          <div
            key={label}
            className={`post-ad-step ${i === step ? 'post-ad-step--active' : ''} ${i < step ? 'post-ad-step--done' : ''}`}
            role="listitem"
            aria-current={i === step ? 'step' : undefined}
          >
            <span className="post-ad-step__num">{i < step ? '✓' : i + 1}</span>
            <span className="post-ad-step__label">{label}</span>
          </div>
        ))}
      </div>

      <form className="post-ad-form" onSubmit={handleSubmit} noValidate>
        {/* ── Step 0: Category ── */}
        {step === 0 && (
          <div className="post-ad-panel">
            <h2>Choisissez une catégorie</h2>
            <div className="post-ad-categories">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  className={`post-ad-cat-btn ${form.category === cat.name ? 'post-ad-cat-btn--active' : ''}`}
                  onClick={() => update('category', cat.name)}
                  aria-pressed={form.category === cat.name}
                >
                  <span>{cat.icon}</span>
                  <span>{cat.name}</span>
                </button>
              ))}
            </div>
            {errors.category && <p className="field-error">{errors.category}</p>}
          </div>
        )}

        {/* ── Step 1: Details ── */}
        {step === 1 && (
          <div className="post-ad-panel">
            <h2>Détails de l'annonce</h2>

            <div className="form-field">
              <label htmlFor="title">Titre de l'annonce *</label>
              <input id="title" type="text" placeholder="Ex: iPhone 13 Pro 256GB vert" maxLength={80} value={form.title} onChange={(e) => update('title', e.target.value)} />
              <div className="field-meta">
                {errors.title ? <span className="field-error">{errors.title}</span> : <span />}
                <span className="field-count">{form.title.length}/80</span>
              </div>
            </div>

            <div className="form-field">
              <label htmlFor="description">Description *</label>
              <textarea id="description" rows={5} placeholder="Décrivez votre article : état, caractéristiques, raison de la vente..." maxLength={1000} value={form.description} onChange={(e) => update('description', e.target.value)} />
              <div className="field-meta">
                {errors.description ? <span className="field-error">{errors.description}</span> : <span />}
                <span className="field-count">{form.description.length}/1000</span>
              </div>
            </div>

            <div className="form-row">
              <div className="form-field">
                <label htmlFor="price">Prix (FCFA) *</label>
                <input id="price" type="number" min={0} placeholder="Ex: 50000" value={form.price} onChange={(e) => update('price', e.target.value)} />
                {errors.price && <span className="field-error">{errors.price}</span>}
              </div>
              <div className="form-field">
                <label htmlFor="condition">État *</label>
                <select id="condition" value={form.condition} onChange={(e) => update('condition', e.target.value)}>
                  <option value="">Choisir l'état</option>
                  {conditions.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
                {errors.condition && <span className="field-error">{errors.condition}</span>}
              </div>
            </div>

            <div className="form-field">
              <label htmlFor="city">Ville *</label>
              <select id="city" value={form.city} onChange={(e) => update('city', e.target.value)}>
                <option value="">Choisir votre ville</option>
                {cities.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              {errors.city && <span className="field-error">{errors.city}</span>}
            </div>
          </div>
        )}

        {/* ── Step 2: Photos ── */}
        {step === 2 && (
          <div className="post-ad-panel">
            <h2>Ajoutez des photos</h2>
            <p className="post-ad-panel__hint">Jusqu'à 5 photos. Les annonces avec photos reçoivent 3× plus de contacts.</p>

            <label className="photo-upload-zone" htmlFor="photos" aria-label="Ajouter des photos">
              <span className="photo-upload-zone__icon">📷</span>
              <span className="photo-upload-zone__text">Cliquez pour ajouter des photos</span>
              <span className="photo-upload-zone__sub">JPG, PNG · Max 5 Mo chacune</span>
              <input id="photos" type="file" accept="image/*" multiple onChange={handleImageChange} style={{ display: 'none' }} />
            </label>

            {form.images.length > 0 && (
              <div className="photo-previews">
                {form.images.map((src, i) => (
                  <div key={i} className="photo-preview">
                    <img src={src} alt={`Photo ${i + 1}`} />
                    {i === 0 && <span className="photo-preview__main">Principale</span>}
                    <button type="button" className="photo-preview__remove" onClick={() => removeImage(i)} aria-label={`Supprimer photo ${i + 1}`}>✕</button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── Step 3: Contact ── */}
        {step === 3 && (
          <div className="post-ad-panel">
            <h2>Vos coordonnées</h2>
            <p className="post-ad-panel__hint">Ces informations seront visibles sur votre annonce.</p>

            <div className="form-field">
              <label htmlFor="name">Prénom *</label>
              <input id="name" type="text" placeholder="Ex: Jean-Pierre" value={form.name} onChange={(e) => update('name', e.target.value)} />
              {errors.name && <span className="field-error">{errors.name}</span>}
            </div>

            <div className="form-field">
              <label htmlFor="phone">Numéro de téléphone *</label>
              <input id="phone" type="tel" placeholder="+237 6XX XXX XXX" value={form.phone} onChange={(e) => update('phone', e.target.value)} />
              {errors.phone && <span className="field-error">{errors.phone}</span>}
            </div>

            {/* Summary */}
            <div className="post-ad-summary">
              <h3>Récapitulatif</h3>
              <div className="post-ad-summary__row"><span>Catégorie</span><strong>{form.category}</strong></div>
              <div className="post-ad-summary__row"><span>Titre</span><strong>{form.title}</strong></div>
              <div className="post-ad-summary__row"><span>Prix</span><strong>{form.price ? new Intl.NumberFormat('fr-CM').format(form.price) + ' FCFA' : '—'}</strong></div>
              <div className="post-ad-summary__row"><span>État</span><strong>{form.condition || '—'}</strong></div>
              <div className="post-ad-summary__row"><span>Ville</span><strong>{form.city || '—'}</strong></div>
              <div className="post-ad-summary__row"><span>Photos</span><strong>{form.images.length} photo(s)</strong></div>
            </div>
          </div>
        )}

        {/* Navigation */}
        <div className="post-ad-nav">
          {step > 0 && (
            <button type="button" className="btn-outline" onClick={prev}>← Retour</button>
          )}
          <div style={{ flex: 1 }} />
          {step < STEPS.length - 1 ? (
            <button type="button" className="btn-primary" onClick={next}>Suivant →</button>
          ) : (
            <button type="submit" className="btn-primary post-ad-submit">
              ✅ Publier l'annonce
            </button>
          )}
        </div>
      </form>
    </main>
  );
}
