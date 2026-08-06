'use client';
import { useEffect, useState } from 'react';
import AdminShell from '@/components/AdminShell';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import styles from './users.module.css';

interface AdminUser {
  firebaseUid: string;
  phone: string;
  displayName: string | null;
  city: string | null;
  active: boolean;
  createdAt: string;
  listingCount?: number;
}

const MOCK: AdminUser[] = [
  { firebaseUid: 'uid1', phone: '+237 612 345 678', displayName: 'Jean-Pierre K.', city: 'Douala', active: true, createdAt: '2024-01-15T10:00:00Z', listingCount: 5 },
  { firebaseUid: 'uid2', phone: '+237 690 123 456', displayName: 'Marie A.', city: 'Yaoundé', active: true, createdAt: '2024-02-20T08:30:00Z', listingCount: 12 },
  { firebaseUid: 'uid3', phone: '+237 677 890 123', displayName: 'Paul N.', city: 'Bamenda', active: false, createdAt: '2024-03-05T14:00:00Z', listingCount: 2 },
];

export default function UsersPage() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [toggling, setToggling] = useState<string | null>(null);

  useEffect(() => {
    api.get('/admin/users')
      .then(r => setUsers(r.data.content ?? r.data))
      .catch(() => setUsers(MOCK))
      .finally(() => setLoading(false));
  }, []);

  async function toggleActive(uid: string, current: boolean) {
    setToggling(uid);
    try {
      await api.patch(`/admin/users/${uid}/active`, { active: !current });
      setUsers(prev => prev.map(u => u.firebaseUid === uid ? { ...u, active: !current } : u));
      toast.success(current ? 'Utilisateur désactivé' : 'Utilisateur activé');
    } catch {
      toast.error('Erreur lors de la mise à jour.');
    } finally { setToggling(null); }
  }

  const filtered = users.filter(u =>
    u.phone.includes(search) ||
    (u.displayName?.toLowerCase().includes(search.toLowerCase()) ?? false) ||
    (u.city?.toLowerCase().includes(search.toLowerCase()) ?? false)
  );

  return (
    <AdminShell>
      <div className={styles.header}>
        <div>
          <h1 className="page-title">Utilisateurs</h1>
          <p className="page-subtitle">{users.length} utilisateurs enregistrés</p>
        </div>
      </div>

      <div className={`card ${styles.tableCard}`}>
        <div className={styles.toolbar}>
          <input
            type="search" placeholder="Rechercher par nom, téléphone, ville…"
            value={search} onChange={e => setSearch(e.target.value)}
            className={styles.searchInput}
          />
        </div>

        {loading ? (
          <div className={styles.loading}>Chargement…</div>
        ) : (
          <div className={styles.tableWrap}>
            <table>
              <thead>
                <tr>
                  <th>Utilisateur</th>
                  <th>Téléphone</th>
                  <th>Ville</th>
                  <th>Annonces</th>
                  <th>Inscrit le</th>
                  <th>Statut</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(user => (
                  <tr key={user.firebaseUid}>
                    <td>
                      <div className={styles.userCell}>
                        <div className={styles.avatar}>{(user.displayName ?? user.phone).charAt(0).toUpperCase()}</div>
                        <span>{user.displayName ?? '—'}</span>
                      </div>
                    </td>
                    <td>{user.phone}</td>
                    <td>{user.city ?? '—'}</td>
                    <td>{user.listingCount ?? 0}</td>
                    <td>{new Date(user.createdAt).toLocaleDateString('fr-CM')}</td>
                    <td>
                      <span className={`badge ${user.active ? 'badge-green' : 'badge-red'}`}>
                        {user.active ? 'Actif' : 'Désactivé'}
                      </span>
                    </td>
                    <td>
                      <button
                        className={`btn ${user.active ? 'btn-danger' : 'btn-primary'} ${styles.actionBtn}`}
                        onClick={() => toggleActive(user.firebaseUid, user.active)}
                        disabled={toggling === user.firebaseUid}
                      >
                        {toggling === user.firebaseUid ? '…' : user.active ? 'Désactiver' : 'Activer'}
                      </button>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr><td colSpan={7} className={styles.empty}>Aucun utilisateur trouvé.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AdminShell>
  );
}
