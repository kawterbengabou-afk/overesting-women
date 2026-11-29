// ============================================================
//  components/ProductCard.jsx
//  Carte produit vêtement avec changement d'image par couleur
// ============================================================
import { useState } from 'react';
import { ShoppingBag, Zap } from 'lucide-react';
import useCartStore from '../store/cartStore';
import { formatPrice } from '../data/wilayas';

export default function ProductCard({ product }) {
  // Normaliser les variantes (compatibilité variants[] ou colors[]/image)
  const variants = product.variants?.length
    ? product.variants
    : (product.colors || []).map((color, idx) => ({
        color,
        colorName: product.colorNames?.[idx] || '',
        image: product.image,
      }));

  const defaultVariantIdx = Math.max(
    0,
    variants.findIndex(v => v.image === product.image)
  );

  const [selectedSize, setSelectedSize] = useState(
    product.sizes?.[1] ?? product.sizes?.[0] ?? null
  );
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(defaultVariantIdx);
  const [added, setAdded] = useState(false);

  const { addItem, openCheckout } = useCartStore();

  const activeVariant  = variants[selectedVariantIdx] || null;
  const displayedImage = activeVariant?.image || product.image;
  const selectedColor  = activeVariant?.color || null;
  const selectedColorName = activeVariant?.colorName || null;

  const handleAddToCart = () => {
    addItem(
      { ...product, image: displayedImage },
      {
        size: selectedSize,
        color: selectedColor,
        colorName: selectedColorName,
      }
    );
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  };

  const handleOrderNow = () => {
    addItem(
      { ...product, image: displayedImage },
      {
        size: selectedSize,
        color: selectedColor,
        colorName: selectedColorName,
      }
    );
    openCheckout();
  };

  return (
    <div className="product-card group flex flex-col">
      {/* ── Image (object-top pour bien cadrer le haut des robes) ── */}
      <div className="relative overflow-hidden aspect-[3/4] bg-rose-light">
        <img
          src={displayedImage}
          alt={`${product.name}${selectedColorName ? ` — ${selectedColorName}` : ''}`}
          className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
        {/* Badge */}
        {product.badge && (
          <span
            className={`absolute top-2.5 left-2.5 sm:top-3 sm:left-3 text-[10px] sm:text-xs font-sans font-bold px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full
              ${product.badge === 'Nouveau'
                ? 'bg-rose-deep text-white'
                : 'bg-charcoal text-white'}`}
          >
            {product.badge}
          </span>
        )}
        {/* Overlay léger au hover */}
        <div className="hidden sm:block absolute inset-0 bg-charcoal/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
      </div>

      {/* ── Informations ── */}
      <div className="p-3 sm:p-4 flex flex-col flex-1 gap-2.5 sm:gap-3">
        {/* Nom + Prix */}
        <div>
          <h3 className="font-serif text-base sm:text-lg font-semibold text-charcoal leading-tight line-clamp-2 min-h-[2.4em] sm:min-h-0">
            {product.name}
          </h3>
          <div className="flex flex-wrap items-baseline gap-1.5 sm:gap-2 mt-1">
            <span className="font-sans text-sm sm:text-base font-bold text-rose-deep">
              {formatPrice(product.price)}
            </span>
            {product.oldPrice && (
              <span className="font-sans text-xs sm:text-sm text-charcoal/40 line-through">
                {formatPrice(product.oldPrice)}
              </span>
            )}
          </div>
        </div>

        {/* Sélecteur de taille */}
        {product.sizes && (
          <div>
            <p className="font-sans text-[11px] sm:text-xs text-charcoal/60 mb-1">
              Taille&nbsp;: <span className="font-semibold text-charcoal">{selectedSize}</span>
            </p>
            <div className="flex flex-wrap gap-1 sm:gap-1.5">
              {product.sizes.map(size => (
                <button
                  key={size}
                  type="button"
                  onClick={() => setSelectedSize(size)}
                  className={`min-w-[30px] h-8 sm:w-9 sm:h-9 px-1 text-[11px] sm:text-xs font-sans font-semibold rounded-lg border-2 transition-all duration-200
                    ${selectedSize === size
                      ? 'border-rose-deep bg-rose-deep text-white'
                      : 'border-rose-pastel text-charcoal hover:border-rose-deep'}`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Sélecteur de couleur (change immédiatement la photo) */}
        {variants.length > 0 && (
          <div>
            <p className="font-sans text-[11px] sm:text-xs text-charcoal/60 mb-1 truncate">
              Couleur&nbsp;:&nbsp;
              <span className="font-semibold text-charcoal">{selectedColorName}</span>
            </p>
            <div className="flex flex-wrap gap-1.5 sm:gap-2">
              {variants.map((variant, idx) => (
                <button
                  key={`${variant.color}-${variant.colorName}`}
                  type="button"
                  title={variant.colorName}
                  aria-label={`Couleur ${variant.colorName}`}
                  onClick={() => setSelectedVariantIdx(idx)}
                  className={`w-6 h-6 sm:w-7 sm:h-7 rounded-full border-2 transition-all duration-200
                    ${selectedVariantIdx === idx
                      ? 'border-rose-deep scale-110 shadow-btn ring-2 ring-rose-pastel'
                      : 'border-gray-200 hover:border-rose-pastel'}`}
                  style={{ backgroundColor: variant.color }}
                />
              ))}
            </div>
          </div>
        )}

        {/* Boutons action */}
        <div className="flex flex-col gap-2 mt-auto pt-1">
          <button
            type="button"
            onClick={handleAddToCart}
            className={`w-full min-h-[42px] flex items-center justify-center gap-1.5 sm:gap-2 px-2.5 py-2 rounded-xl text-xs sm:text-sm font-sans font-semibold
              transition-all duration-300 border-2 active:scale-95
              ${added
                ? 'bg-green-600 border-green-600 text-white'
                : 'bg-rose-deep border-rose-deep text-white hover:bg-rose-hover hover:border-rose-hover shadow-btn'}`}
          >
            <ShoppingBag size={15} className="flex-shrink-0" />
            <span className="truncate">{added ? '✓ Ajouté !' : 'Ajouter au panier'}</span>
          </button>

          <button
            type="button"
            onClick={handleOrderNow}
            className="w-full min-h-[42px] flex items-center justify-center gap-1.5 sm:gap-2 px-2.5 py-2 rounded-xl text-xs sm:text-sm font-sans font-semibold
                       border-2 border-rose-deep text-rose-deep hover:bg-rose-pastel/50 active:scale-95 transition-all duration-300"
          >
            <Zap size={15} className="flex-shrink-0" />
            <span className="truncate">Commander</span>
          </button>
        </div>
      </div>
    </div>
  );
}
