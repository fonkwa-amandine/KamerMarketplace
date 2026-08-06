'use client';
import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAdminAuth } from '@/context/AdminAuthContext';
import toast from 'react-hot-toast';
import styles from './AdminShell.module.css';

const NAV = [
  { href: '/',             icon: '📊', label: 'Tableau de bord' },
  { href: '/listings',     icon: '🏷️',  label: 'Annonces'        },
  { href: '/users',        icon: '👥', label: 'Utilisateurs'    },
  { href: '/categories',   icon: '🗂️',  label: 'Catégories'      },
];

export default function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAdminAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  async function handleLogout() {
    await logout();
    toast.success('Déconnecté');
    router.replace('/auth/login');
  }

  return (
    <div className={styles.shell}>
      {/* ── Sidebar ── */}
      <aside className={`${styles.sidebar} ${sidebarOpen ? styles.sidebarOpen : ''}`}>
        <div className={styles.sidebarLogo}>
          <span>Kamer</span><span className={styles.logoAccent}>Admin</span>
        </div>

        <nav className={styles.nav}>
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`${styles.navItem} ${pathname === item.href ? styles.navActive : ''}`}
              onClick={() => setSidebarOpen(false)}
            >
              <span className={styles.navIcon}>{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>

        <div className={styles.sidebarFooter}>
          <div className={styles.sidebarUser}>
            <div className={styles.userAvatar}>{user?.phoneNumber?.slice(-2) ?? 'A'}</div>
            <div>
              <p className={styles.userPhone}>{user?.phoneNumber ?? 'Admin'}</p>
              <p className={styles.userRole}>Administrateur</p>
            </div>
          </div>
          <button className={styles.logoutBtn} onClick={handleLogout}>
            ⏻ Déconnexion
          </button>
        </div>
      </aside>

      {/* Overlay for mobile */}
      {sidebarOpen && <div className={styles.overlay} onClick={() => setSidebarOpen(false)} />}

      {/* ── Main area ── */}
      <div className={styles.main}>
        <header className={styles.topbar}>
          <button className={styles.hamburger} onClick={() => setSidebarOpen(true)} aria-label="Menu">
            <span /><span /><span />
          </button>
          <div className={styles.topbarRight}>
            <span className={styles.topbarBadge}>🟢 Système opérationnel</span>
          </div>
        </header>
        <main className={styles.content}>{children}</main>
      </div>
    </div>
  );
}
