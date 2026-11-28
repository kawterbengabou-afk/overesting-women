// ============================================================
//  components/Header.jsx
//  En-tête sticky avec logo, navigation, panier et menu mobile
// ============================================================
import { useState, useEffect } from 'react';
import { ShoppingBag, Menu, X } from 'lucide-react';
import useCartStore from '../store/cartStore';

const NAV_LINKS = [
  { label: 'Accueil',    href: '#accueil',    category: null },
  { label: 'Boutique',   href: '#boutique',   category: 'all' },
  { label: 'Nouveautés', href: '#boutique',   category: 'nouveautes' },
  { label: 'Contact',    href: '#contact',    category: null },
];

export default function Header({ onSelectCategory }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const { openCart, getTotalItems } = useCartStore();
  const totalItems = getTotalItems();

  // Effet ombre sur scroll
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Clic sur un lien de navigation
  const handleLinkClick = (link) => {
    setMenuOpen(false);
    if (link.category && onSelectCategory) {
      onSelectCategory(link.category);
    }
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300
        ${scrolled || menuOpen
          ? 'bg-white/95 backdrop-blur-md shadow-soft text-charcoal'
          : 'bg-transparent text-white'}`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 md:h-20">

          {/* ── Logo ── */}
          <a href="#accueil" className="flex items-center gap-2.5 group min-w-0">
            <img
              src="/logo.jpg"
              alt="Logo OVERESTING WOMEN"
              className="w-10 h-10 md:w-11 md:h-11 rounded-full object-cover border border-rose-pastel shadow-sm flex-shrink-0"
            />
            <div className="flex flex-col leading-tight min-w-0">
              <span className={`font-serif text-lg md:text-2xl font-semibold tracking-wide transition-colors duration-200
                ${scrolled || menuOpen ? 'text-charcoal group-hover:text-rose-deep' : 'text-white drop-shadow-sm'}`}>
                OR
              </span>
              <span className={`font-sans text-[9px] md:text-[10px] font-medium tracking-[0.18em] uppercase truncate
                ${scrolled || menuOpen ? 'text-rose-deep' : 'text-rose-pastel drop-shadow-sm'}`}>
                Overesting Women
              </span>
            </div>
          </a>

          {/* ── Navigation desktop ── */}
          <nav className="hidden md:flex items-center gap-8">
            {NAV_LINKS.map(link => (
              <a
                key={link.label}
                href={link.href}
                onClick={(e) => {
                  if (link.category) {
                    e.preventDefault();
                    handleLinkClick(link);
                  }
                }}
                className={`font-sans text-sm font-medium transition-colors duration-200 relative group
                  ${scrolled || menuOpen ? 'text-charcoal hover:text-rose-deep' : 'text-white/95 hover:text-white drop-shadow-sm'}`}
              >
                {link.label}
                <span className={`absolute -bottom-1 left-0 w-0 h-px group-hover:w-full transition-all duration-300
                  ${scrolled || menuOpen ? 'bg-rose-deep' : 'bg-white'}`} />
              </a>
            ))}
          </nav>

          {/* ── Panier + Burger ── */}
          <div className="flex items-center gap-1.5 sm:gap-3">
            {/* Bouton panier (zone tactile >= 44px) */}
            <button
              onClick={openCart}
              aria-label="Ouvrir le panier"
              className={`relative min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl transition-colors duration-200
                ${scrolled || menuOpen ? 'hover:bg-rose-pastel/50 text-charcoal' : 'hover:bg-white/15 text-white'}`}
            >
              <ShoppingBag size={22} />
              {totalItems > 0 && (
                <span className="absolute top-1 right-1 bg-rose-deep text-white text-[10px]
                                 font-bold w-5 h-5 rounded-full flex items-center justify-center">
                  {totalItems > 9 ? '9+' : totalItems}
                </span>
              )}
            </button>

            {/* Burger mobile (zone tactile >= 44px) */}
            <button
              onClick={() => setMenuOpen(v => !v)}
              aria-label={menuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
              aria-expanded={menuOpen}
              className={`md:hidden min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl transition-colors duration-200
                ${scrolled || menuOpen ? 'hover:bg-rose-pastel/50 text-charcoal' : 'hover:bg-white/15 text-white'}`}
            >
              {menuOpen
                ? <X size={24} />
                : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* ── Menu mobile fluide ── */}
      <div
        className={`md:hidden overflow-hidden transition-all duration-300 ease-in-out
          ${menuOpen ? 'max-h-72 opacity-100 border-t border-rose-pastel/40' : 'max-h-0 opacity-0'}`}
      >
        <nav className="bg-white px-4 py-3 flex flex-col">
          {NAV_LINKS.map(link => (
            <a
              key={link.label}
              href={link.href}
              onClick={(e) => {
                if (link.category) e.preventDefault();
                handleLinkClick(link);
              }}
              className="font-sans text-base font-medium text-charcoal hover:text-rose-deep
                         active:bg-rose-light/60 px-3 py-3.5 rounded-xl
                         border-b border-rose-pastel/25 last:border-0 transition-colors"
            >
              {link.label}
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}
