// ============================================================
//  components/admin/ProtectedRoute.jsx
//  Protège les routes admin — redirige vers /admin/login si non connecté
// ============================================================
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function ProtectedRoute() {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen bg-cream flex flex-col items-center justify-center gap-4">
        <div className="w-12 h-12 rounded-full border-2 border-rose-pastel border-t-rose-deep animate-spin" />
        <p className="font-serif text-lg text-charcoal/70 tracking-wide">
          Vérification de la session...
        </p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/admin/login" state={{ from: location }} replace />;
  }

  return <Outlet />;
}
