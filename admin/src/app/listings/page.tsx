'use client';
import { useEffect, useState } from 'react';
import AdminShell from '@/components/AdminShell';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import Image from 'next/image';
import styles from './listings.module.css';

interface AdminListing {
  id: number;
  title: string;
  price: number;
  city: string;
  status: string;
  condition: string;
  category: { name: string };
  seller: { displayName: string; phone: string };
  imageUrls: string[];
  createdAt: string;
}

const STATUS_LABELS: Record<string, string> = {
  ACTIVE: 'Actif', SOLD: 'Vendu', PAUSED: 'Suspendu', DELETED: 'Supprimé',
};
const STATUS_BADGE: Record<string, string> = {
  ACTIVE: 'badge-green', SOLD: 'badge-gray', PAUSED: 'badge-yellow', DELETED: 'badge-red',
};

const MOCK: AdminListing[] = [
  { id: 1, title: 'iPhone 13 Pro', price: 280000, city: 'Douala', status: 'ACTIVE', condition: 'TRES_BON_ETAT', category: { name: 'Électronique' }, seller: { displayName: 'Jean K.', phone: '+237612345678' }, imageUrls: ['https://images.unsplash.com/photo-1632661674596-df8be070a5c5?w=80'], createdAt: '2024-06-01T10:00:00Z' },
  { id: 2, title: 'Robe Kaba', price: 15000, city: 'Yaoundé', status: 'ACTIVE', condition: 'NEUF', category: { name: 'Vêtements' }, seller: { displayName: 'Marie A.', phone: '+237690123456' }, imageUrls: ['https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=80'], createdAt: '2024-06-02T08:00:00Z' },
  { id: 3, title: 'Réfrigérateur Samsung', price: 120000, city: 'Douala', status: 'PAUSED', condition: 'BON_ETAT', category: { name: 'Maison' }, seller: { displayName: 'Paul N.', phone: '+237677890123' }, imageUrls: ['https://images.unsplash.com/photo-1571175443880-49e1d25b2bc5?w=80'], createdAt: '2024-06-03T12:00:00Z' },
];

export default function ListingsPage() {
  const [listings, setListings] = useState<AdminListing[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [acting, setActing] = useState<number | null>(null);

  useEffect(() => {
    api.get('/admin/listings')
      .then(r => setListings(r.data.content ?? r.data))
      .catch(() => setListings(MOCK))
      .finally(() => setLoading(false));
  }, []);

  async function setStatus(id: number, status: string) {
    setActing(id);
    try {
      await api.patch(`/admin/listings/${id}/status`, { status });
      setListings(prev => prev.map(l => l.id === id ? { ...l, status } : l));
      toast.success(`Annonce ${STATUS_LABELS[status].toLowerCase()}`);
    } catch { toast.error('Erreur.'); }
    finally { setActing(null); }
  }

  async function deleteListing(id: number) {
    if (!confirm('Supprimer définitivement cette annonce ?')) return;
    setActing(id);
    try {
      await api.delete(`/admin/listings/${id}`);
      setListings(prev => prev.filter(l => l.id !== id));
      toast.success('Annonce supprimée.');
    } catch { toast.error('Erreur.'); }
    finally { setActing(null); }
  }

  const filtered = listings.filter(l => {
    const matchSearch = l.title.toLowerCase().includes(search.toLowerCase()) ||
      l.seller.displayName.toLowerCase().includes(search.toLowerCase()) ||
      l.city.toLowerCase().includes(search.toLowerCase());
    const matchStatus = !statusFilter || l.status === statusFilter;
    return matchSearch && matchStatus;
  });

  return (
    <AdminShell>
      <div className={styles.header}>
        <div>
          <h1 className="page-title">Annonces</h1>
          <p className="page-subtitle">{listings.length} annonces au total</p>
        </div>
      </div>

      <div className={`card ${styles.tableCard}`}>
        <div className={styles.toolbar}>
          <input type="search" placeholder="Rechercher…" value={search}
            onChange={e => setSearch(e.target.value)} className={styles.searchInput} />
          <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className={styles.filterSelect}>
            <option value="">Tous les statuts</option>
            {Object.entries(STATUS_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </div>

        {loading ? <div className={styles.loading}>Chargement…</div> : (
          <div className={styles.tableWrap}>
            <table>
              <thead>
                <tr>
                  <th>Annonce</th>
                  <th>Vendeur</th>
                  <th>Prix</th>
                  <th>Ville</th>
                  <th>Catégorie</th>
                  <th>Statut</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(l => (
                  <tr key={l.id}>
                    <td>
                      <div className={styles.listingCell}>
                        {l.imageUrls[0] && (
                          <div className={styles.thumb}>
                            <Image src={l.imageUrls[0]} alt={l.title} width={48} height={48} style={{ objectFit: 'cover', borderRadius: 6 }} />
                          </div>
                        )}
                        <span className={styles.listingTitle}>{l.title}</span>
                      </div>
                    </td>
                    <td>
                      <div>{l.seller.displayName}</div>
                      <div className={styles.sellerPhone}>{l.seller.phone}</div>
                    </td>
                    <td>{new Intl.NumberFormat('fr-CM').format(l.price)} FCFA</td>
                    <td>{l.city}</td>
                    <td>{l.category.name}</td>
                    <td><span className={`badge ${STATUS_BADGE[l.status] ?? 'badge-gray'}`}>{STATUS_LABELS[l.status] ?? l.status}</span></td>
                    <td className={styles.dateCell}>{new Date(l.createdAt).toLocaleDateString('fr-CM')}</td>
                    <td>
                      <div className={styles.actions}>
                        {l.status === 'ACTIVE' && (
                          <button className="btn btn-ghost" style={{ fontSize: 12, padding: '4px 10px' }}
                            onClick={() => setStatus(l.id, 'PAUSED')} disabled={acting === l.id}>
                            Suspendre
                          </button>
                        )}
                        {l.status === 'PAUSED' && (
                          <button className="btn btn-primary" style={{ fontSize: 12, padding: '4px 10px' }}
                            onClick={() => setStatus(l.id, 'ACTIVE')} disabled={acting === l.id}>
                            Réactiver
                          </button>
                        )}
                        <button className="btn btn-danger" style={{ fontSize: 12, padding: '4px 10px' }}
                          onClick={() => deleteListing(l.id)} disabled={acting === l.id}>
                          Supprimer
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && <tr><td colSpan={8} className={styles.empty}>Aucune annonce trouvée.</td></tr>}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AdminShell>
  );
}
