// ============================================================
//  App.jsx — Racine de l'application OVERESTING WOMEN
// ============================================================
import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { supabase }      from './lib/supabase';
import { AuthProvider }  from './context/AuthContext';
import ProtectedRoute    from './components/admin/ProtectedRoute';
import AdminLayout       from './components/admin/AdminLayout';
import AdminLogin        from './pages/admin/AdminLogin';
import AdminOrders       from './pages/admin/AdminOrders';
import AdminProducts     from './pages/admin/AdminProducts';
import Header            from './components/Header';
import LookbookSlider    from './components/LookbookSlider';
import Avantages         from './components/Avantages';
import Catalogue         from './components/Catalogue';
import CartDrawer        from './components/CartDrawer';
import Footer            from './components/Footer';

function Storefront() {
  const [activeCategory, setActiveCategory] = useState('all');
  const [products,       setProducts]       = useState([]);
  const [loading,        setLoading]        = useState(true);
  const [error,          setError]          = useState(null);

  // Chargement des produits depuis la table Supabase "products"
  useEffect(() => {
    let isMounted = true;

    async function fetchProducts() {
      setLoading(true);
      setError(null);

      if (!supabase) {
        const msg =
          'Configuration Supabase manquante : VITE_SUPABASE_URL ou VITE_SUPABASE_ANON_KEY introuvable dans .env.';
        console.error('[Supabase]', msg);
        if (isMounted) {
          setError(msg);
          setProducts([]);
          setLoading(false);
        }
        return;
      }

      try {
        const response = await supabase
          .from('products')
          .select('id, name, description, price, image_url, stock, created_at')
          .order('created_at', { ascending: false });

        // Log complet de la réponse Supabase dans la console du navigateur
        console.log('[Supabase] Réponse complète table "products" :', response);

        if (!isMounted) return;

        if (response.error) {
          setError(response.error.message || 'Erreur lors du chargement des produits Supabase.');
          setProducts([]);
        } else {
          const mapped = (response.data || []).map((row) => ({
            id: row.id,
            name: row.name || 'Modèle sans nom',
            description: row.description || '',
            price: Number(row.price) || 0,
            image: row.image_url || '',
            image_url: row.image_url || '',
            stock: row.stock,
            created_at: row.created_at,
            category: 'robes',
            categoryLabel: 'COLLECTION',
            sizes: ['S', 'M', 'L', 'XL'],
            isNew: true,
            featuredInSlider: true,
          }));
          setProducts(mapped);
        }
      } catch (err) {
        console.error('[Supabase] Exception lors du chargement des produits :', err);
        if (isMounted) {
          setError(err?.message || 'Impossible de contacter Supabase.');
          setProducts([]);
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    fetchProducts();

    return () => {
      isMounted = false;
    };
  }, []);

  // Sélectionner une catégorie et défiler vers la boutique
  const handleSelectCategory = (categoryId) => {
    setActiveCategory(categoryId);
    const el = document.getElementById('boutique');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col overflow-x-hidden">
      {/* En-tête transparent / minimaliste sticky */}
      <Header onSelectCategory={handleSelectCategory} />

      {/* Contenu principal */}
      <main className="flex-1">
        {/* 1. Slider Éditorial Parallaxe Infini (100vh) */}
        <LookbookSlider
          featuredProducts={products}
          loading={loading}
          error={error}
          onSelectCategory={handleSelectCategory}
        />

        {/* 2. Avantages / Réassurance */}
        <Avantages />

        {/* 3. Catalogue vêtements féminins */}
        <Catalogue
          products={products}
          loading={loading}
          error={error}
          activeCategory={activeCategory}
          setActiveCategory={setActiveCategory}
        />
      </main>

      {/* 4. Pied de page + Contact */}
      <Footer onSelectCategory={handleSelectCategory} />

      {/* Panier & Tunnel de commande */}
      <CartDrawer />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Boutique publique */}
          <Route path="/" element={<Storefront />} />

          {/* Connexion Admin */}
          <Route path="/admin/login" element={<AdminLogin />} />

          {/* Back-office protégé */}
          <Route path="/admin" element={<ProtectedRoute />}>
            <Route element={<AdminLayout />}>
              <Route index element={<Navigate to="/admin/commandes" replace />} />
              <Route path="commandes" element={<AdminOrders />} />
              <Route path="produits" element={<AdminProducts />} />
            </Route>
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
