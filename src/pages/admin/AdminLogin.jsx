// ============================================================
//  pages/admin/AdminLogin.jsx
//  Page de connexion administrateur (/admin/login)
// ============================================================
import { useState } from 'react';
import { Navigate, useNavigate, Link } from 'react-router-dom';
import { Lock, Mail, Eye, EyeOff, ArrowLeft, AlertCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function AdminLogin() {
  const { user, loading, signIn } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!loading && user) {
    return <Navigate to="/admin/commandes" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Veuillez saisir votre adresse e-mail et votre mot de passe.');
      return;
    }

    setSubmitting(true);
    try {
      await signIn(email, password);
      navigate('/admin/commandes', { replace: true });
    } catch (err) {
      const msg = err?.message || '';
      if (msg.toLowerCase().includes('invalid login credentials')) {
        setError('E-mail ou mot de passe incorrect.');
      } else if (msg.toLowerCase().includes('email not confirmed')) {
        setError('Votre adresse e-mail n’a pas encore été confirmée.');
      } else {
        setError(msg || 'Impossible de se connecter. Veuillez réessayer.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-cream flex flex-col justify-center items-center px-4 py-10 relative overflow-hidden">
      {/* Décoration subtile */}
      <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-rose-pastel/30 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-lavender/60 blur-3xl pointer-events-none" />

      <div className="w-full max-w-md relative z-10">
        {/* Retour boutique */}
        <div className="mb-6">
          <Link
            to="/"
            className="inline-flex items-center gap-2 font-sans text-xs font-medium text-charcoal/70 hover:text-rose-deep transition-colors"
          >
            <ArrowLeft size={15} />
            <span>Retour à la boutique</span>
          </Link>
        </div>

        {/* Carte de connexion */}
        <div className="bg-white rounded-2xl shadow-soft border border-rose-pastel/50 p-7 sm:p-9">
          {/* Logo & Titre */}
          <div className="flex flex-col items-center text-center mb-8">
            <img
              src="/logo.jpg"
              alt="Logo OVERESTING WOMEN"
              className="w-16 h-16 rounded-full object-cover border-2 border-rose-pastel shadow-sm mb-4"
            />
            <span className="font-sans text-[10px] font-semibold uppercase tracking-[0.22em] text-rose-deep mb-1">
              Overesting Women
            </span>
            <h1 className="font-serif text-3xl font-semibold text-charcoal">
              Espace Admin
            </h1>
            <p className="font-sans text-sm text-charcoal/60 mt-1.5">
              Connectez-vous pour gérer vos commandes et vos produits
            </p>
          </div>

          {/* Message d'erreur */}
          {error && (
            <div className="mb-5 flex items-start gap-2.5 bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm font-sans">
              <AlertCircle size={18} className="flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email */}
            <div>
              <label htmlFor="admin-email" className="form-label">
                Adresse e-mail
              </label>
              <div className="relative">
                <Mail
                  size={17}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-charcoal/40 pointer-events-none"
                />
                <input
                  id="admin-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@overesting-women.dz"
                  className="form-input pl-10"
                />
              </div>
            </div>

            {/* Mot de passe */}
            <div>
              <label htmlFor="admin-password" className="form-label">
                Mot de passe
              </label>
              <div className="relative">
                <Lock
                  size={17}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-charcoal/40 pointer-events-none"
                />
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="form-input pl-10 pr-11"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-charcoal/45 hover:text-rose-deep transition-colors"
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn-primary w-full py-3.5 text-sm flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                  <span>Connexion en cours...</span>
                </>
              ) : (
                <span>Se connecter</span>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
