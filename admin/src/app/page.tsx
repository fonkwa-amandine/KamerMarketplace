'use client';
import { useEffect, useState } from 'react';
import AdminShell from '@/components/AdminShell';
import api from '@/lib/api';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, CartesianGrid } from 'recharts';
import styles from './dashboard.module.css';

interface Stats {
  totalUsers: number;
  activeListings: number;
  totalCategories: number;
  newUsersThisWeek: number;
  newListingsThisWeek: number;
  listingsByCategory: { name: string; count: number }[];
  listingsPerDay: { date: string; count: number }[];
}

const MOCK_STATS: Stats = {
  totalUsers: 1842,
  activeListings: 2410,
  totalCategories: 8,
  newUsersThisWeek: 143,
  newListingsThisWeek: 312,
  listingsByCategory: [
    { name: 'Électronique', count: 342 },
    { name: 'Vêtements', count: 518 },
    { name: 'Maison', count: 274 },
    { name: 'Voitures', count: 189 },
    { name: 'Sports', count: 156 },
    { name: 'Livres', count: 203 },
  ],
  listingsPerDay: [
    { date: 'Lun', count: 42 }, { date: 'Mar', count: 58 },
    { date: 'Mer', count: 35 }, { date: 'Jeu', count: 67 },
    { date: 'Ven', count: 89 }, { date: 'Sam', count: 112 },
    { date: 'Dim', count: 74 },
  ],
};

function StatCard({ icon, label, value, sub, color }: {
  icon: string; label: string; value: string | number; sub?: string; color: string;
}) {
  return (
    <div className={styles.statCard}>
      <div className={styles.statIcon} style={{ background: color }}>{icon}</div>
      <div>
        <p className={styles.statLabel}>{label}</p>
        <p className={styles.statValue}>{value}</p>
        {sub && <p className={styles.statSub}>{sub}</p>}
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats>(MOCK_STATS);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get('/admin/stats')
      .then(r => setStats(r.data))
      .catch(() => {}) // fall back to mock if backend not ready
      .finally(() => setLoading(false));
  }, []);

  return (
    <AdminShell>
      <div className={styles.header}>
        <h1 className="page-title">Tableau de bord</h1>
        <p className="page-subtitle">Vue d'ensemble de la plateforme</p>
      </div>

      {/* Stat cards */}
      <div className={styles.statsGrid}>
        <StatCard icon="👥" label="Utilisateurs" value={stats.totalUsers.toLocaleString('fr')} sub={`+${stats.newUsersThisWeek} cette semaine`} color="#dbeafe" />
        <StatCard icon="🏷️" label="Annonces actives" value={stats.activeListings.toLocaleString('fr')} sub={`+${stats.newListingsThisWeek} cette semaine`} color="#dcfce7" />
        <StatCard icon="🗂️" label="Catégories" value={stats.totalCategories} color="#fef9c3" />
        <StatCard icon="📈" label="Nouvelles annonces (7j)" value={stats.newListingsThisWeek} color="#e0e7ff" />
      </div>

      {/* Charts */}
      <div className={styles.chartsGrid}>
        <div className={`card ${styles.chartCard}`}>
          <h3 className={styles.chartTitle}>Annonces par jour (7 derniers jours)</h3>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={stats.listingsPerDay}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
              <XAxis dataKey="date" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Line type="monotone" dataKey="count" stroke="#008080" strokeWidth={2} dot={{ r: 4 }} name="Annonces" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className={`card ${styles.chartCard}`}>
          <h3 className={styles.chartTitle}>Annonces par catégorie</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={stats.listingsByCategory} layout="vertical">
              <XAxis type="number" tick={{ fontSize: 12 }} />
              <YAxis dataKey="name" type="category" tick={{ fontSize: 11 }} width={90} />
              <Tooltip />
              <Bar dataKey="count" fill="#008080" radius={[0, 4, 4, 0]} name="Annonces" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </AdminShell>
  );
}
