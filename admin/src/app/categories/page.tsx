'use client';
import { useEffect, useState } from 'react';
import AdminShell from '@/components/AdminShell';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import styles from './categories.module.css';

interface Category { id: number; name: string; icon: string; description: string; createdAt: string; listingCount?: number; }

const MOCK: Category[] = [
  { id: 1, name: 'Électronique', icon: '📱', description: 'Téléphones, ordinateurs…', createdAt: '2024-01-01T00:00:00Z', listingCount: 342 },
  { id: 2, name: 'Vêtements', icon: '👗', description: 'Habits, chaussures…', createdAt: '2024-01-01T00:00:00Z', listingCount: 518 },
  { id: 3, name: 'Maison & Jardin', icon: '🏠', description: 'Meubles, électroménager…', createdAt: '2024-01-01T00:00:00Z', listingCount: 274 },
];

const EMPTY_FORM = { name: '', icon: '', description: '' };

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get('/categories')
      .then(r => setCategories(r.data))
      .catch(() => setCategories(MOCK))
      .finally(() => setLoading(false));
  }, []);

  function openCreate() { setEditing(null); setForm(EMPTY_FORM); setShowModal(true); }
  function openEdit(cat: Category) { setEditing(cat); setForm({ name: cat.name, icon: cat.icon, description: cat.description }); setShowModal(true); }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim()) return toast.error('Le nom est obligatoire.');
    setSaving(true);
    try {
      if (editing) {
        const { data } = await api.put(`/categories/${editing.id}`, form);
        setCategories(prev => prev.map(c => c.id === editing.id ? { ...c, ...data } : c));
        toast.success('Catégorie modifiée !');
      } else {
        const { data } = await api.post('/categories', form);
        setCategories(prev => [...prev, data]);
        toast.success('Catégorie créée !');
      }
      setShowModal(false);
    } catch (err: any) {
      toast.error(err.response?.data?.error ?? 'Erreur lors de la sauvegarde.');
    } finally { setSaving(false); }
  }

  async function handleDelete(id: number, name: string) {
    if (!confirm(`Supprimer la catégorie "${name}" ?`)) return;
    try {
      await api.delete(`/categories/${id}`);
      setCategories(prev => prev.filter(c => c.id !== id));
      toast.success('Catégorie supprimée.');
    } catch (err: any) {
      toast.error(err.response?.data?.error ?? 'Impossible de supprimer (des annonces y sont liées).');
    }
  }

  return (
    <AdminShell>
      <div className={styles.header}>
        <div>
          <h1 className="page-title">Catégories</h1>
          <p className="page-subtitle">{categories.length} catégories</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate}>+ Nouvelle catégorie</button>
      </div>

      {loading ? <div className={styles.loading}>Chargement…</div> : (
        <div className={styles.grid}>
          {categories.map(cat => (
            <div key={cat.id} className={`card ${styles.catCard}`}>
              <div className={styles.catIcon}>{cat.icon || '📦'}</div>
              <div className={styles.catInfo}>
                <h3 className={styles.catName}>{cat.name}</h3>
                <p className={styles.catDesc}>{cat.description || '—'}</p>
                <p className={styles.catCount}>{cat.listingCount ?? 0} annonce{(cat.listingCount ?? 0) !== 1 ? 's' : ''}</p>
              </div>
              <div className={styles.catActions}>
                <button className="btn btn-ghost" style={{ fontSize: 12, padding: '4px 10px' }} onClick={() => openEdit(cat)}>Modifier</button>
                <button className="btn btn-danger" style={{ fontSize: 12, padding: '4px 10px' }} onClick={() => handleDelete(cat.id, cat.name)}>Supprimer</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create / Edit modal */}
      {showModal && (
        <div className={styles.modalOverlay} onClick={() => setShowModal(false)}>
          <div className={styles.modal} onClick={e => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <h2>{editing ? 'Modifier la catégorie' : 'Nouvelle catégorie'}</h2>
              <button className={styles.modalClose} onClick={() => setShowModal(false)}>✕</button>
            </div>
            <form onSubmit={handleSave} className={styles.modalForm}>
              <div className={styles.field}>
                <label>Nom *</label>
                <input type="text" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Ex: Électronique" maxLength={60} required />
              </div>
              <div className={styles.field}>
                <label>Icône (emoji)</label>
                <input type="text" value={form.icon} onChange={e => setForm(f => ({ ...f, icon: e.target.value }))} placeholder="Ex: 📱" maxLength={4} />
              </div>
              <div className={styles.field}>
                <label>Description</label>
                <textarea rows={3} value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="Description courte…" maxLength={200} />
              </div>
              <div className={styles.modalActions}>
                <button type="button" className="btn btn-ghost" onClick={() => setShowModal(false)}>Annuler</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Sauvegarde…' : editing ? 'Sauvegarder' : 'Créer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
