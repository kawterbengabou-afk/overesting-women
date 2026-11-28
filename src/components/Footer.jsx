// ============================================================
//  components/Footer.jsx
//  Pied de page — logo, liens vêtements, réseaux, contact
// ============================================================
import { MessageCircle, Mail, Phone, MapPin } from 'lucide-react';

// Icône Instagram SVG
const InstagramIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" xmlns="http://www.w3.org/2000/svg">
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
    <circle cx="12" cy="12" r="4"/>
    <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/>
  </svg>
);

// Icône TikTok SVG
const TikTokIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
    <path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-2.88 2.5 2.89 2.89 0 01-2.89-2.89 2.89 2.89 0 012.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 00-.79-.05 6.34 6.34 0 00-6.34 6.34 6.34 6.34 0 006.34 6.34 6.34 6.34 0 006.33-6.34V8.73a8.19 8.19 0 004.86 1.56V6.84a4.85 4.85 0 01-1.09-.15z"/>
  </svg>
);

const QUICK_LINKS = [
  { label: 'Accueil',    href: '#accueil',  category: null },
  { label: 'Boutique',   href: '#boutique', category: 'all' },
  { label: 'Nouveautés', href: '#boutique', category: 'nouveautes' },
  { label: 'Contact',    href: '#contact',  category: null },
];

const CATEGORIES_LINKS = [
  { label: 'Robes',             id: 'robes' },
  { label: 'Ensembles',         id: 'ensembles' },
  { label: 'Hauts & Chemises',  id: 'hauts' },
  { label: 'Pantalons & Jupes', id: 'pantalons' },
  { label: 'Nouveautés ✨',     id: 'nouveautes' },
];

export default function Footer({ onSelectCategory }) {
  return (
    <footer id="contact" className="bg-charcoal text-white">
      {/* Zone principale */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 md:gap-10">

          {/* ── Logo + Description ── */}
          <div className="sm:col-span-2 lg:col-span-1">
            <div className="flex items-center gap-3 mb-4">
              <img
                src="/logo.jpg"
                alt="Logo OVERESTING WOMEN"
                className="w-12 h-12 rounded-full object-cover border border-rose-pastel/50"
              />
              <div>
                <p className="font-serif text-2xl font-semibold text-white leading-tight">OR</p>
                <p className="font-sans text-[10px] font-medium text-rose-pastel tracking-[0.2em] uppercase">
                  Overesting Women
                </p>
              </div>
            </div>
            <p className="font-sans text-sm text-white/60 leading-relaxed mb-5 max-w-xs">
              Prêt-à-porter féminin élégant et accessible, livré partout en Algérie. Paiement à la livraison.
            </p>
            {/* Réseaux sociaux */}
            <div className="flex gap-3">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram OVERESTING WOMEN"
                className="w-11 h-11 rounded-xl bg-white/10 hover:bg-rose-deep flex items-center justify-center transition-colors duration-200"
              >
                <InstagramIcon />
              </a>
              <a
                href="https://tiktok.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="TikTok OVERESTING WOMEN"
                className="w-11 h-11 rounded-xl bg-white/10 hover:bg-rose-deep flex items-center justify-center transition-colors duration-200"
              >
                <TikTokIcon />
              </a>
              <a
                href="https://wa.me/213XXXXXXXXX"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp OVERESTING WOMEN"
                className="w-11 h-11 rounded-xl bg-white/10 hover:bg-rose-deep flex items-center justify-center transition-colors duration-200"
              >
                <MessageCircle size={18} />
              </a>
            </div>
          </div>

          {/* ── Liens rapides ── */}
          <div>
            <h4 className="font-serif text-base font-semibold text-rose-pastel mb-4">Navigation</h4>
            <ul className="space-y-2.5">
              {QUICK_LINKS.map(l => (
                <li key={l.label}>
                  <a
                    href={l.href}
                    onClick={(e) => {
                      if (l.category && onSelectCategory) {
                        e.preventDefault();
                        onSelectCategory(l.category);
                      }
                    }}
                    className="font-sans text-sm text-white/60 hover:text-white transition-colors duration-200 inline-block py-0.5"
                  >
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* ── Catégories Vêtements ── */}
          <div>
            <h4 className="font-serif text-base font-semibold text-rose-pastel mb-4">Catégories</h4>
            <ul className="space-y-2.5">
              {CATEGORIES_LINKS.map(cat => (
                <li key={cat.id}>
                  <a
                    href="#boutique"
                    onClick={(e) => {
                      if (onSelectCategory) {
                        e.preventDefault();
                        onSelectCategory(cat.id);
                      }
                    }}
                    className="font-sans text-sm text-white/60 hover:text-white transition-colors duration-200 inline-block py-0.5"
                  >
                    {cat.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* ── Contact ── */}
          <div>
            <h4 className="font-serif text-base font-semibold text-rose-pastel mb-4">Contact</h4>
            <ul className="space-y-3">
              <li className="flex items-start gap-2.5">
                <Phone size={15} className="text-rose-pastel mt-0.5 flex-shrink-0" />
                <span className="font-sans text-sm text-white/60">+213 5XX XXX XXX</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail size={15} className="text-rose-pastel mt-0.5 flex-shrink-0" />
                <a
                  href="mailto:contact@overesting-women.dz"
                  className="font-sans text-sm text-white/60 hover:text-white transition-colors break-all"
                >
                  contact@overesting-women.dz
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin size={15} className="text-rose-pastel mt-0.5 flex-shrink-0" />
                <span className="font-sans text-sm text-white/60">Algérie — Livraison 58 Wilayas</span>
              </li>
            </ul>

            {/* Badge COD */}
            <div className="mt-6 inline-flex items-center gap-2 bg-white/10 rounded-xl px-4 py-2.5">
              <span className="text-lg">💳</span>
              <div>
                <p className="font-sans text-xs font-semibold text-white">Cash on Delivery</p>
                <p className="font-sans text-[10px] text-white/50">Paiement à la livraison</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Barre bas ── */}
      <div className="border-t border-white/10 px-4 sm:px-6 lg:px-8 py-5">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="font-sans text-xs text-white/40 text-center">
            © 2025 OVERESTING WOMEN. Tous droits réservés.
          </p>
          <div className="flex gap-4">
            <a href="#" className="font-sans text-xs text-white/40 hover:text-white/70 transition-colors">
              Politique de confidentialité
            </a>
            <a href="#" className="font-sans text-xs text-white/40 hover:text-white/70 transition-colors">
              CGV
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
