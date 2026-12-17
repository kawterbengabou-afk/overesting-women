// ============================================================
//  components/admin/AdminLayout.jsx
//  Structure commune du back-office (navigation + déconnexion)
// ============================================================
import { useState } from 'react';
import { NavLink, Outlet, Link, useNavigate } from 'react-router-dom';
import { Package, ShoppingBag, LogOut, ExternalLink, Menu, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const NAV_ITEMS = [
  { to: '/admin/commandes', label: 'Commandes', icon: ShoppingBag },
  { to: '/admin/produits',  label: 'Produits',  icon: Package },
];

export default function AdminLayout() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await signOut();
      navigate('/admin/login', { replace: true });
    } catch (err) {
      console.error('[Auth] Erreur déconnexion :', err);
    } finally {
      setSigningOut(false);
    }
  };

  const navLinkClass = ({ isActive }) =>
    `flex items-center gap-2.5 px-4 py-2.5 rounded-xl font-sans text-sm font-medium transition-all duration-200 ${
      isActive
        ? 'bg-rose-deep text-white shadow-btn'
        : 'text-charcoal/75 hover:bg-rose-light hover:text-rose-deep'
    }`;

  return (
    <div className="min-h-screen bg-cream flex flex-col">
      {/* ── En-tête Admin ── */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-rose-pastel/50 shadow-soft">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 md:h-20 gap-4">

            {/* Logo */}
            <Link to="/admin/commandes" className="flex items-center gap-3 min-w-0 group">
              <img
                src="/logo.jpg"
                alt="Logo OVERESTING WOMEN"
                className="w-10 h-10 rounded-full object-cover border border-rose-pastel shadow-sm flex-shrink-0"
              />
              <div className="flex flex-col leading-tight min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-serif text-xl font-semibold text-charcoal group-hover:text-rose-deep transition-colors">
                    OR
                  </span>
                  <span className="text-[10px] font-sans font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-rose-light text-rose-deep border border-rose-pastel/60">
                    Admin
                  </span>
                </div>
                <span className="font-sans text-[10px] font-medium tracking-[0.18em] uppercase text-rose-deep truncate">
                  Overesting Women
                </span>
              </div>
            </Link>

            {/* Navigation desktop */}
            <nav className="hidden md:flex items-center gap-2" aria-label="Navigation administration">
              {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
                <NavLink key={to} to={to} className={navLinkClass}>
                  <Icon size={17} />
                  <span>{label}</span>
                </NavLink>
              ))}
            </nav>

            {/* Actions droite */}
            <div className="hidden md:flex items-center gap-3">
              {user?.email && (
                <span className="text-xs font-sans text-charcoal/60 bg-cream px-3 py-1.5 rounded-lg border border-rose-pastel/40 max-w-[200px] truncate">
                  {user.email}
                </span>
              )}

              <Link
                to="/"
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl font-sans text-xs font-medium text-charcoal/70 hover:text-rose-deep hover:bg-rose-light/70 transition-colors"
              >
                <ExternalLink size={15} />
                <span>Boutique</span>
              </Link>

              <button
                type="button"
                onClick={handleSignOut}
                disabled={signingOut}
                className="flex items-center gap-2 px-4 py-2 rounded-xl font-sans text-sm font-medium border border-rose-pastel text-charcoal hover:bg-rose-deep hover:text-white hover:border-rose-deep transition-all duration-200 disabled:opacity-50"
              >
                <LogOut size={16} />
                <span>{signingOut ? 'Déconnexion...' : 'Déconnexion'}</span>
              </button>
            </div>

            {/* Bouton menu mobile */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
              className="md:hidden min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl hover:bg-rose-light text-charcoal transition-colors"
            >
              {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {/* Menu mobile */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-rose-pastel/40 bg-white px-4 py-4 space-y-3">
            <nav className="flex flex-col gap-2">
              {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  className={navLinkClass}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <Icon size={17} />
                  <span>{label}</span>
                </NavLink>
              ))}
            </nav>

            <div className="pt-3 border-t border-rose-pastel/40 flex flex-col gap-2">
              {user?.email && (
                <p className="text-xs font-sans text-charcoal/60 px-2 truncate">
                  Connecté : {user.email}
                </p>
              )}
              <div className="flex items-center gap-2">
                <Link
                  to="/"
                  className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl font-sans text-xs font-medium bg-cream text-charcoal/80 border border-rose-pastel/50"
                >
                  <ExternalLink size={15} />
                  <span>Voir la boutique</span>
                </Link>
                <button
                  type="button"
                  onClick={handleSignOut}
                  disabled={signingOut}
                  className="flex-1 flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl font-sans text-xs font-semibold bg-rose-light text-rose-deep border border-rose-pastel"
                >
                  <LogOut size={15} />
                  <span>Déconnexion</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* ── Contenu principal ── */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-10">
        <Outlet />
      </main>
    </div>
  );
}
