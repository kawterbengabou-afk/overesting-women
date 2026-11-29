// ============================================================
//  components/LookbookSlider.jsx
//  Slider éditorial infini style "Argent Loop Infinite Slider"
//  Règle d'or : 1 seule photo principale par modèle vedette
// ============================================================
import { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import { ArrowDown } from 'lucide-react';
import { formatPrice } from '../data/wilayas';

const lerp = (start, end, factor) => start + (end - start) * factor;
const mod  = (n, m) => ((n % m) + m) % m;

export default function LookbookSlider({
  featuredProducts = [],
  loading = false,
  error = null,
  onSelectCategory,
}) {
  // Règle d'or : 1 seul visuel principal (1 seule slide) par modèle vedette — jamais de doublons de variantes
  const slides = useMemo(() => {
    const seenIds = new Set();
    const uniqueFeatured = [];
    for (const p of featuredProducts) {
      if (!seenIds.has(p.id)) {
        seenIds.add(p.id);
        uniqueFeatured.push(p);
      }
    }
    return uniqueFeatured.map((product, index) => ({
      id: product.id,
      num: String(index + 1).padStart(2, '0'),
      name: product.name.toUpperCase(),
      category: product.categoryLabel || product.category.toUpperCase(),
      categoryId: product.category,
      price: formatPrice(product.price),
      description: product.description,
      image: product.image,
    }));
  }, [featuredProducts]);

  const containerRef         = useRef(null);
  const projectRefs          = useRef([]);
  const imgRefs              = useRef([]);
  const minimapImgTrackRef   = useRef(null);
  const minimapLeftTrackRef  = useRef(null);
  const minimapRightTrackRef = useRef(null);

  const targetIndexRef  = useRef(0);
  const currentIndexRef = useRef(0);
  const rafRef          = useRef(null);
  const snapTimerRef    = useRef(null);
  const isDraggingRef   = useRef(false);
  const touchStartRef   = useRef({ x: 0, y: 0, startTarget: 0 });

  const [activeIndex, setActiveIndex] = useState(0);
  const total = slides.length;

  // Snap magnétique net sur la pièce la plus proche
  const scheduleSnap = useCallback((delay = 140) => {
    clearTimeout(snapTimerRef.current);
    snapTimerRef.current = setTimeout(() => {
      targetIndexRef.current = Math.round(targetIndexRef.current);
    }, delay);
  }, []);

  const goToIndex = useCallback(
    (idx) => {
      if (total <= 1) return;
      const currentWrapped = mod(Math.round(targetIndexRef.current), total);
      let diff = idx - currentWrapped;
      if (diff > total / 2) diff -= total;
      if (diff < -total / 2) diff += total;
      targetIndexRef.current += diff;
    },
    [total]
  );

  // Boucle d'animation GPU-only (transform3d + lerp 0.08)
  useEffect(() => {
    if (total === 0) return;
    let lastRounded = 0;

    const animate = () => {
      currentIndexRef.current = lerp(currentIndexRef.current, targetIndexRef.current, 0.08);
      const slideHeight = containerRef.current?.clientHeight || window.innerHeight || 700;

      for (let i = 0; i < total; i++) {
        const el = projectRefs.current[i];
        const imgEl = imgRefs.current[i];
        if (!el) continue;

        const offset =
          total === 1
            ? 0
            : mod(i - currentIndexRef.current + total / 2, total) - total / 2;
        const y = offset * slideHeight;

        el.style.transform = `translate3d(0, ${y}px, 0)`;

        if (imgEl) {
          const parallaxY = -offset * 110;
          imgEl.style.transform = `translate3d(0, ${parallaxY}px, 0) scale(1.12)`;
        }
      }

      // Synchronisation des 3 pistes de la carte centrale
      const wrappedPos = mod(currentIndexRef.current, total);

      if (minimapImgTrackRef.current) {
        const h = minimapImgTrackRef.current.firstElementChild?.clientHeight || 220;
        minimapImgTrackRef.current.style.transform = `translate3d(0, ${-wrappedPos * h}px, 0)`;
      }
      if (minimapLeftTrackRef.current) {
        const h = minimapLeftTrackRef.current.firstElementChild?.clientHeight || 110;
        minimapLeftTrackRef.current.style.transform = `translate3d(0, ${-wrappedPos * h}px, 0)`;
      }
      if (minimapRightTrackRef.current) {
        const h = minimapRightTrackRef.current.firstElementChild?.clientHeight || 110;
        minimapRightTrackRef.current.style.transform = `translate3d(0, ${-wrappedPos * h}px, 0)`;
      }

      const rounded = mod(Math.round(currentIndexRef.current), total);
      if (rounded !== lastRounded) {
        lastRounded = rounded;
        setActiveIndex(rounded);
      }

      rafRef.current = requestAnimationFrame(animate);
    };

    rafRef.current = requestAnimationFrame(animate);
    return () => {
      cancelAnimationFrame(rafRef.current);
      clearTimeout(snapTimerRef.current);
    };
  }, [total]);

  // Défilement à la molette avec arrêt magnétique (snap)
  useEffect(() => {
    const el = containerRef.current;
    if (!el || total <= 1) return;

    const onWheel = (e) => {
      e.preventDefault();
      const delta = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      targetIndexRef.current += delta * 0.0022;
      scheduleSnap(140);
    };

    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [scheduleSnap, total]);

  // Glissement tactile (swipe mobile)
  const handleTouchStart = (e) => {
    if (total <= 1 || e.target.closest('button, a')) return;
    clearTimeout(snapTimerRef.current);
    isDraggingRef.current = true;
    const t = e.touches[0];
    touchStartRef.current = {
      x: t.clientX,
      y: t.clientY,
      startTarget: targetIndexRef.current,
    };
  };

  const handleTouchMove = (e) => {
    if (!isDraggingRef.current || total <= 1) return;
    const t = e.touches[0];
    const dy = t.clientY - touchStartRef.current.y;
    const dx = t.clientX - touchStartRef.current.x;
    const delta = Math.abs(dy) >= Math.abs(dx) ? dy : dx;
    targetIndexRef.current = touchStartRef.current.startTarget - delta / 220;
  };

  const handleTouchEnd = () => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    targetIndexRef.current = Math.round(targetIndexRef.current);
  };

  // Drag souris desktop
  const handleMouseDown = (e) => {
    if (total <= 1 || e.target.closest('button, a')) return;
    clearTimeout(snapTimerRef.current);
    isDraggingRef.current = true;
    touchStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      startTarget: targetIndexRef.current,
    };
  };

  const handleMouseMove = (e) => {
    if (!isDraggingRef.current || total <= 1) return;
    const dy = e.clientY - touchStartRef.current.y;
    targetIndexRef.current = touchStartRef.current.startTarget - dy / 260;
  };

  const handleMouseUp = () => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    targetIndexRef.current = Math.round(targetIndexRef.current);
  };

  const scrollToCatalogue = () => {
    document.getElementById('boutique')?.scrollIntoView({ behavior: 'smooth' });
  };

  if (loading) {
    return (
      <section id="accueil" aria-label="Lookbook OVERESTING WOMEN" className="relative w-full">
        <div className="parallax-container flex flex-col items-center justify-center px-6 text-center bg-cream">
          <div className="w-10 h-10 border-2 border-rose-pastel border-t-rose-deep rounded-full animate-spin mb-4" />
          <p className="font-serif text-2xl text-charcoal">Chargement de la collection...</p>
        </div>
      </section>
    );
  }

  if (error || total === 0) {
    return (
      <section id="accueil" aria-label="Lookbook OVERESTING WOMEN" className="relative w-full">
        <div className="parallax-container flex flex-col items-center justify-center px-6 text-center bg-cream">
          <div className="max-w-md bg-white border border-rose-pastel rounded-2xl p-6 shadow-card">
            <p className="font-serif text-2xl font-semibold text-charcoal mb-2">
              {error ? 'Erreur de chargement Supabase' : 'Aucun produit disponible'}
            </p>
            <p className="font-sans text-sm text-charcoal/70 break-words mb-5">
              {error || 'La table "products" sur Supabase a renvoyé 0 produit.'}
            </p>
            <button
              type="button"
              onClick={scrollToCatalogue}
              className="inline-flex items-center gap-2 bg-rose-deep hover:bg-rose-hover text-white
                         px-5 py-2.5 rounded-full text-xs sm:text-sm font-sans font-medium transition-all"
            >
              Voir le catalogue
              <ArrowDown size={14} />
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      id="accueil"
      aria-label="Lookbook OVERESTING WOMEN"
      className="relative w-full"
    >
      <div
        ref={containerRef}
        className="parallax-container select-none cursor-grab active:cursor-grabbing"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        {/* ── Arrière-plan 100vh en boucle infinie (1 photo par modèle) ── */}
        <ul className="project-list">
          {slides.map((item, index) => (
            <li
              key={item.id}
              ref={(el) => { projectRefs.current[index] = el; }}
              className="project"
            >
              <img
                ref={(el) => { imgRefs.current[index] = el; }}
                src={item.image}
                alt={item.name}
                draggable={false}
                className="w-full h-full object-cover object-top will-change-transform"
              />
              <div
                className="absolute inset-0 pointer-events-none"
                style={{ backgroundColor: 'rgba(45, 36, 39, 0.24)' }}
              />
            </li>
          ))}
        </ul>

        {/* ── Carte centrale flottante (Minimap Card) ── */}
        <div className="minimap">
          <div className="minimap-wrapper">
            {/* Colonne Gauche : Numéro + Catégorie + Nom du modèle */}
            <div className="minimap-info-list minimap-info-left">
              <div ref={minimapLeftTrackRef} className="will-change-transform">
                {slides.map((item) => (
                  <div key={item.id} className="minimap-info-slide text-left">
                    <div className="flex items-center gap-2 mb-1.5">
                      <span className="font-sans text-[11px] font-semibold tracking-[0.2em] text-rose-deep">
                        {item.num}
                      </span>
                      <span className="w-4 h-px bg-rose-pastel" />
                      <span className="font-sans text-[10px] font-semibold tracking-[0.2em] uppercase text-charcoal/60">
                        {item.category}
                      </span>
                    </div>
                    <h2 className="font-serif text-lg sm:text-xl md:text-2xl font-semibold text-charcoal tracking-wide leading-tight">
                      {item.name}
                    </h2>
                  </div>
                ))}
              </div>
            </div>

            {/* Centre : Aperçu photo synchronisé (object-top) */}
            <div
              className="minimap-img-preview cursor-pointer"
              onClick={() => onSelectCategory?.(slides[activeIndex]?.categoryId || 'all')}
              title="Voir dans le catalogue"
            >
              <div ref={minimapImgTrackRef} className="will-change-transform">
                {slides.map((item) => (
                  <div key={item.id} className="minimap-img-slide">
                    <img
                      src={item.image}
                      alt={item.name}
                      draggable={false}
                      className="w-full h-full object-cover object-top"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Colonne Droite : Prix en DA + Courte description */}
            <div className="minimap-info-list minimap-info-right">
              <div ref={minimapRightTrackRef} className="will-change-transform">
                {slides.map((item) => (
                  <div key={item.id} className="minimap-info-slide sm:text-right">
                    <p className="font-sans text-sm sm:text-base font-bold text-rose-deep tracking-wide mb-1">
                      {item.price}
                    </p>
                    <p className="font-sans text-xs sm:text-sm text-charcoal/70 leading-snug">
                      {item.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Points indicateurs discrets sous la carte */}
          {total > 1 && (
            <div className="flex items-center justify-center gap-2 mt-3">
              {slides.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => goToIndex(idx)}
                  aria-label={`Afficher ${item.name}`}
                  className={`h-1.5 rounded-full transition-all duration-300
                    ${activeIndex === idx ? 'w-6 bg-white' : 'w-1.5 bg-white/50 hover:bg-white/80'}`}
                />
              ))}
            </div>
          )}
        </div>

        {/* ── Bouton discret en bas pour explorer le catalogue ── */}
        <div className="absolute bottom-5 sm:bottom-7 left-1/2 -translate-x-1/2 z-30">
          <button
            type="button"
            onClick={scrollToCatalogue}
            className="inline-flex items-center gap-2 bg-white/95 hover:bg-white text-charcoal hover:text-rose-deep
                       px-5 py-2.5 rounded-full text-xs sm:text-sm font-sans font-medium tracking-wide
                       shadow-card transition-all duration-300 active:scale-95 whitespace-nowrap"
          >
            Explorer le catalogue &amp; Commander
            <ArrowDown size={14} className="text-rose-deep animate-bounce" />
          </button>
        </div>
      </div>
    </section>
  );
}
