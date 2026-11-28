// ============================================================
//  components/Catalogue.jsx
//  Grille produits 100% Vêtements Féminins avec filtres
// ============================================================
import { useMemo } from 'react';
import { PRODUCTS, CATEGORIES, NEW_PRODUCTS } from '../data/products';
import ProductCard from './ProductCard';

export default function Catalogue({ activeCategory, setActiveCategory }) {
  // Filtrage des produits selon la catégorie sélectionnée
  const filteredProducts = useMemo(() => {
    if (activeCategory === 'all') return PRODUCTS;
    if (activeCategory === 'nouveautes') return NEW_PRODUCTS;
    return PRODUCTS.filter(p => p.category === activeCategory);
  }, [activeCategory]);

  return (
    <section id="boutique" className="py-16 md:py-24 bg-cream scroll-mt-16 md:scroll-mt-20">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">

        {/* ── En-tête section ── */}
        <div className="text-center mb-8 sm:mb-12 md:mb-14 px-2">
          <p className="font-sans text-xs font-semibold tracking-[0.3em] uppercase text-rose-deep mb-2.5">
            Notre Boutique
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-semibold text-charcoal mb-3 sm:mb-4">
            La Collection Vêtements
          </h2>
          <p className="font-sans text-sm sm:text-base text-charcoal/60 max-w-xl mx-auto">
            Robes, ensembles, hauts, pantalons et jupes soigneusement sélectionnés pour vous.
            Livraison dans les 58 wilayas, paiement à la réception.
          </p>
        </div>

        {/* ── Filtres catégories ── */}
        <div className="flex flex-wrap justify-center gap-2 md:gap-3 mb-8 sm:mb-12">
          {CATEGORIES.map(cat => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`category-badge text-xs sm:text-sm px-3.5 sm:px-5 py-2.5 min-h-[40px]
                ${activeCategory === cat.id
                  ? 'bg-rose-deep text-white shadow-btn'
                  : 'bg-white text-charcoal border border-rose-pastel hover:border-rose-deep hover:text-rose-deep'}`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* ── Grille produits (bien espacée sur mobile) ── */}
        {filteredProducts.length === 0 ? (
          <div className="text-center py-20">
            <p className="font-serif text-2xl text-charcoal/40">Aucun vêtement dans cette catégorie</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5 md:gap-6">
            {filteredProducts.map(product => (
              <ProductCard key={`${activeCategory}-${product.id}`} product={product} />
            ))}
          </div>
        )}

        {/* ── Compteur ── */}
        <div className="text-center mt-10 sm:mt-12">
          <p className="font-sans text-xs sm:text-sm text-charcoal/50">
            Affichage de {filteredProducts.length} modèle{filteredProducts.length > 1 ? 's' : ''}
          </p>
        </div>
      </div>
    </section>
  );
}
