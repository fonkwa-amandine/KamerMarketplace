import type { Metadata } from 'next';
import { AdminAuthProvider } from '@/context/AdminAuthContext';
import { Toaster } from 'react-hot-toast';
import './globals.css';

export const metadata: Metadata = {
  title: 'KamerMarket Admin',
  description: 'Administration panel for KamerMarketplace',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body>
        <AdminAuthProvider>
          {children}
          <Toaster position="top-right" />
        </AdminAuthProvider>
      </body>
    </html>
  );
}
