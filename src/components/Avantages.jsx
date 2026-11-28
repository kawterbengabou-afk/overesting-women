// ============================================================
//  components/Avantages.jsx
//  Section réassurance : 3 blocs
// ============================================================
import { Truck, CreditCard, ShieldCheck } from 'lucide-react';

const AVANTAGES = [
  {
    icon: <CreditCard size={28} className="text-rose-deep" />,
    titre: 'Paiement à la livraison',
    desc: 'Réglez votre commande en espèces directement à la réception. Zéro risque, 100% sécurisé.',
    couleur: 'bg-rose-light',
  },
  {
    icon: <Truck size={28} className="text-rose-deep" />,
    titre: 'Livraison dans les 58 Wilayas',
    desc: 'Nous livrons partout en Algérie, à domicile ou en bureau de livraison. 2 à 5 jours ouvrables.',
    couleur: 'bg-lavender/40',
  },
  {
    icon: <ShieldCheck size={28} className="text-rose-deep" />,
    titre: 'Qualité garantie',
    desc: 'Chaque pièce est soigneusement sélectionnée. Satisfaction assurée ou remboursement immédiat.',
    couleur: 'bg-rose-pastel/40',
  },
];

export default function Avantages() {
  return (
    <section className="py-16 md:py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* En-tête */}
        <div className="text-center mb-12">
          <h2 className="font-serif text-3xl md:text-4xl font-semibold text-charcoal mb-3">
            Pourquoi choisir OVERESTING ?
          </h2>
          <p className="font-sans text-sm text-charcoal/60 max-w-md mx-auto">
            Une expérience d'achat pensée pour vous, sans friction et sans risque.
          </p>
        </div>

        {/* Blocs */}
        <div className="grid md:grid-cols-3 gap-6 md:gap-8">
          {AVANTAGES.map((a, i) => (
            <div
              key={i}
              className={`${a.couleur} rounded-3xl p-7 md:p-8 flex flex-col items-center text-center
                           hover:shadow-soft transition-shadow duration-300`}
            >
              {/* Icône */}
              <div className="w-14 h-14 rounded-2xl bg-white shadow-card flex items-center justify-center mb-5">
                {a.icon}
              </div>
              <h3 className="font-serif text-xl font-semibold text-charcoal mb-2">{a.titre}</h3>
              <p className="font-sans text-sm text-charcoal/65 leading-relaxed">{a.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
