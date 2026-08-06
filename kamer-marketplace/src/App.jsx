import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar/Navbar';
import Footer from './components/Footer/Footer';
import Home from './pages/Home/Home';
import Listings from './pages/Listings/Listings';
import ProductDetail from './pages/ProductDetail/ProductDetail';
import PostAd from './pages/PostAd/PostAd';
import Auth from './pages/Auth/Auth';
import './index.css';

// Redirects to /connexion if the user is not logged in,
// preserving the page they tried to visit so we can redirect back after login.
function RequireAuth({ children }) {
  const { isAuthenticated } = useAuth();
  const location = useLocation();
  if (!isAuthenticated) {
    return <Navigate to="/connexion" state={{ from: location }} replace />;
  }
  return children;
}

function AppRoutes() {
  return (
    <>
      <Navbar />
      <Routes>
        {/* Public — home shows limited content for guests */}
        <Route path="/" element={<Home />} />

        {/* Auth pages */}
        <Route path="/connexion" element={<Auth />} />
        <Route path="/inscription" element={<Auth />} />

        {/* Protected routes */}
        <Route path="/annonces" element={<RequireAuth><Listings /></RequireAuth>} />
        <Route path="/annonces/:id" element={<RequireAuth><ProductDetail /></RequireAuth>} />
        <Route path="/publier" element={<RequireAuth><PostAd /></RequireAuth>} />

        <Route path="*" element={<NotFound />} />
      </Routes>
      <Footer />
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}

function NotFound() {
  return (
    <main style={{ textAlign: 'center', padding: '120px 20px' }}>
      <p style={{ fontSize: 72 }}>🗺️</p>
      <h1 style={{ fontSize: 28, fontWeight: 800, color: 'var(--gray-800)', margin: '16px 0 8px' }}>
        Page introuvable
      </h1>
      <p style={{ color: 'var(--gray-500)', marginBottom: 28 }}>
        Cette page n'existe pas ou a été déplacée.
      </p>
      <a href="/" className="btn-primary" style={{ textDecoration: 'none', padding: '12px 28px', borderRadius: 6 }}>
        Retour à l'accueil
      </a>
    </main>
  );
}
