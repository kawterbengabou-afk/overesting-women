// ============================================================
//  components/Hero.jsx
//  Section bannière principale avec emplacement vidéo intégré
// ============================================================

export default function Hero({ onSelectCategory }) {
  return (
    <section
      id="accueil"
      className="relative min-h-[calc(100vh-4rem)] md:min-h-screen flex items-center overflow-hidden pt-20 pb-10 md:pt-20 md:pb-0"
      style={{ background: 'linear-gradient(135deg, #FAF6F5 0%, #EBD5DA 50%, #EAE4F2 100%)' }}
    >
      {/* ── Décoration arrière-plan ── */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-32 -right-32 w-72 sm:w-96 h-72 sm:h-96 rounded-full bg-rose-pastel/30 blur-3xl" />
        <div className="absolute -bottom-20 -left-20 w-64 sm:w-72 h-64 sm:h-72 rounded-full bg-lavender/40 blur-3xl" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full py-6 md:py-20">
        <div className="grid md:grid-cols-2 gap-8 md:gap-16 items-center">

          {/* ── Colonne texte ── */}
          <div className="text-center md:text-left order-2 md:order-1">
            {/* Accroche */}
            <p className="inline-block font-sans text-[11px] sm:text-xs font-semibold tracking-[0.22em] sm:tracking-[0.3em] uppercase
                          text-rose-deep bg-rose-pastel/60 px-4 py-2 rounded-full mb-5">
              ✦ Nouvelle Collection 2025
            </p>

            {/* Titre principal */}
            <h1 className="font-serif text-4xl sm:text-6xl lg:text-7xl font-semibold text-charcoal
                           leading-[1.1] mb-4 sm:mb-6">
              L'Élégance
              <br />
              <span className="text-rose-deep italic">à votre image</span>
            </h1>

            {/* Sous-titre */}
            <p className="font-sans text-sm sm:text-base md:text-lg text-charcoal/70 max-w-md mx-auto md:mx-0
                          leading-relaxed mb-7 sm:mb-10">
              Découvrez notre collection exclusive de prêt-à-porter féminin — robes, ensembles,
              hauts et pantalons livrés partout en Algérie, paiement à la livraison.
            </p>

            {/* Boutons CTA (larges et faciles au pouce sur mobile) */}
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center md:justify-start">
              <a
                href="#boutique"
                onClick={(e) => {
                  if (onSelectCategory) {
                    e.preventDefault();
                    onSelectCategory('all');
                  }
                }}
                className="btn-primary text-center text-base px-8 py-4 min-h-[50px] flex items-center justify-center"
              >
                Découvrir la collection
              </a>
              <a
                href="#boutique"
                onClick={(e) => {
                  if (onSelectCategory) {
                    e.preventDefault();
                    onSelectCategory('nouveautes');
                  }
                }}
                className="btn-outline text-center text-base px-8 py-4 min-h-[50px] flex items-center justify-center"
              >
                Voir les nouveautés ✨
              </a>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-3 sm:gap-8 mt-9 sm:mt-12 max-w-sm mx-auto md:mx-0">
              {[
                { value: '+500', label: 'Clientes satisfaites' },
                { value: '58',   label: 'Wilayas livrées' },
                { value: 'COD',  label: 'Paiement livraison' },
              ].map(stat => (
                <div key={stat.label} className="text-center md:text-left">
                  <p className="font-serif text-2xl md:text-3xl font-semibold text-rose-deep">{stat.value}</p>
                  <p className="font-sans text-[11px] sm:text-xs text-charcoal/60 mt-0.5">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* ── Colonne visuel / vidéo ── */}
          <div className="order-1 md:order-2 flex justify-center">
            <div className="relative w-full max-w-[260px] sm:max-w-sm md:max-w-md">
              {/* Cadre décoratif */}
              <div className="hidden sm:block absolute -inset-4 bg-rose-pastel/40 rounded-3xl -rotate-3" />
              <div className="hidden sm:block absolute -inset-4 bg-lavender/30 rounded-3xl rotate-2" />

              {/*
               * ════════════════════════════════════════════
               * ZONE VIDÉO / VISUEL PRODUIT
               * Pour intégrer une vidéo promotionnelle :
               *   1. Placez votre fichier vidéo dans /public/promo.mp4
               *   2. Remplacez ce bloc <img> par :
               *      <video
               *        className="relative rounded-2xl w-full object-cover aspect-[3/4] shadow-soft"
               *        src="/promo.mp4"
               *        autoPlay muted loop playsInline
               *      />
               * ════════════════════════════════════════════
               */}
              <div className="relative rounded-2xl overflow-hidden aspect-[4/5] sm:aspect-[3/4] bg-gradient-to-br
                              from-rose-pastel to-lavender flex flex-col items-center justify-center
                              shadow-soft">
                <img
                  src="https://images.unsplash.com/photo-1483985988355-763728e1935b?w=600&q=85"
                  alt="OVERESTING WOMEN — Collection Prêt-à-Porter"
                  className="absolute inset-0 w-full h-full object-cover"
                  loading="eager"
                />
                {/* Overlay léger */}
                <div className="absolute inset-0 bg-gradient-to-t from-charcoal/40 to-transparent" />
                {/* Badge collection */}
                <div className="absolute bottom-3 left-3 right-3 sm:bottom-6 sm:left-6 sm:right-6">
                  <div className="bg-white/90 backdrop-blur-sm rounded-xl px-3.5 py-2.5 sm:px-4 sm:py-3">
                    <p className="font-serif text-sm font-semibold text-charcoal">
                      Prêt-à-Porter Féminin
                    </p>
                    <p className="font-sans text-[11px] sm:text-xs text-rose-deep mt-0.5">
                      Livraison offerte dès 10 000 DA
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Scroll indicator (desktop) ── */}
      <div className="hidden md:flex absolute bottom-8 left-1/2 -translate-x-1/2 flex-col items-center gap-2 opacity-60">
        <span className="font-sans text-xs text-charcoal/60">Défiler</span>
        <div className="w-px h-10 bg-gradient-to-b from-rose-deep to-transparent animate-pulse" />
      </div>
    </section>
  );
}
