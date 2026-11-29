// ============================================================
//  data/products.js
//  Catalogue 100% Vêtements Féminins — OVERESTING WOMEN
//  Modèles regroupés avec variantes de couleurs + photos locales
// ============================================================

export const CATEGORIES = [
  { id: "all",        label: "Tout voir" },
  { id: "robes",      label: "Robes" },
  { id: "ensembles",  label: "Ensembles" },
  { id: "hauts",      label: "Hauts & Chemises" },
  { id: "pantalons",  label: "Pantalons & Jupes" },
  { id: "nouveautes", label: "Nouveautés ✨" },
];

export const PRODUCTS = [
  // ── MODÈLES PHARES AVEC PHOTOS RÉELLES ─────────────────────
  {
    id: 1,
    name: "Robe Élégance Broderie",
    category: "robes",
    categoryLabel: "ROBES",
    isNew: true,
    featuredInSlider: true,
    price: 6800,
    oldPrice: null,
    // Photo principale unique pour le slider
    image: "/images/robe1-rouge.jpg",
    sizes: ["S", "M", "L", "XL"],
    // Variantes de couleurs regroupées sous ce modèle : Bleu, Rouge, Vert
    variants: [
      { color: "#2563EB", colorName: "Bleu",  image: "/images/robe1-bleu.jpg" },
      { color: "#B91C1C", colorName: "Rouge", image: "/images/robe1-rouge.jpg" },
      { color: "#15803D", colorName: "Vert",  image: "/images/robe1-vert.jpg" },
    ],
    description: "Coupe fluide et finitions brodées raffinées pour une allure féminine.",
    badge: "Nouveau",
  },
  {
    id: 2,
    name: "Robe Velours Royal",
    category: "robes",
    categoryLabel: "ROBES",
    isNew: true,
    featuredInSlider: true,
    price: 7500,
    oldPrice: null,
    // Photo principale unique pour le slider
    image: "/images/robe2-grona.jpg",
    sizes: ["S", "M", "L", "XL"],
    // Variantes de couleurs regroupées sous ce modèle : Bleu, Grenat, Noir
    variants: [
      { color: "#1E40AF", colorName: "Bleu",   image: "/images/robe2-bleu.jpg" },
      { color: "#6B1D2F", colorName: "Grenat", image: "/images/robe2-grona.jpg" },
      { color: "#1C1917", colorName: "Noir",   image: "/images/robe2-noir.jpg" },
    ],
    description: "Matière velours luxueuse et tombé élégant pour vos soirées et occasions.",
    badge: "Nouveau",
  },
  {
    id: 3,
    name: "Robe Sexy For You",
    category: "robes",
    categoryLabel: "NOUVEAUTÉS",
    isNew: true,
    featuredInSlider: true,
    price: 6500,
    oldPrice: null,
    // Photo principale unique pour le slider
    image: "/images/sexy-for-you.jpg",
    sizes: ["S", "M", "L", "XL"],
    variants: [
      { color: "#7F1D1D", colorName: "Rouge Bordeaux", image: "/images/sexy-for-you.jpg" },
    ],
    description: "Silhouette moderne et glamour, idéale pour vos sorties et soirées chic.",
    badge: "Nouveau",
  },

  // ── AUTRES CATÉGORIES DE LA BOUTIQUE ───────────────────────
  {
    id: 4,
    name: "Ensemble Tailleur Chic",
    category: "ensembles",
    categoryLabel: "ENSEMBLES",
    isNew: true,
    featuredInSlider: false,
    price: 8500,
    oldPrice: null,
    image: "https://images.unsplash.com/photo-1594938298603-c8148c4b4057?w=600&q=80",
    sizes: ["S", "M", "L", "XL"],
    variants: [
      { color: "#F5F0EB", colorName: "Crème",      image: "https://images.unsplash.com/photo-1594938298603-c8148c4b4057?w=600&q=80" },
      { color: "#2D2427", colorName: "Noir",       image: "https://images.unsplash.com/photo-1594938298603-c8148c4b4057?w=600&q=80" },
      { color: "#B55D73", colorName: "Vieux rose", image: "https://images.unsplash.com/photo-1594938298603-c8148c4b4057?w=600&q=80" },
    ],
    description: "Ensemble blazer structuré et pantalon taille haute, ligne moderne.",
    badge: "Nouveau",
  },
  {
    id: 5,
    name: "Ensemble Linen Doux",
    category: "ensembles",
    categoryLabel: "ENSEMBLES",
    isNew: false,
    featuredInSlider: false,
    price: 5500,
    oldPrice: 7000,
    image: "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=600&q=80",
    sizes: ["S", "M", "L", "XL"],
    variants: [
      { color: "#EBD5DA", colorName: "Rose",        image: "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=600&q=80" },
      { color: "#C4A882", colorName: "Sable",       image: "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=600&q=80" },
      { color: "#F5F0EB", colorName: "Blanc cassé", image: "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=600&q=80" },
    ],
    description: "Ensemble pantalon large et haut assorti en lin léger, confort et élégance.",
    badge: "-21%",
  },
  {
    id: 6,
    name: "Blouse Dentelle Fine",
    category: "hauts",
    categoryLabel: "HAUTS",
    isNew: true,
    featuredInSlider: false,
    price: 4200,
    oldPrice: null,
    image: "https://images.unsplash.com/photo-1485462537746-965f33f7f6a7?w=600&q=80",
    sizes: ["S", "M", "L", "XL"],
    variants: [
      { color: "#FFFFFF", colorName: "Blanc",  image: "https://images.unsplash.com/photo-1485462537746-965f33f7f6a7?w=600&q=80" },
      { color: "#EBD5DA", colorName: "Rose",   image: "https://images.unsplash.com/photo-1485462537746-965f33f7f6a7?w=600&q=80" },
      { color: "#F5F0EB", colorName: "Ivoire", image: "https://images.unsplash.com/photo-1485462537746-965f33f7f6a7?w=600&q=80" },
    ],
    description: "Détails délicats et manches aériennes, toucher coton doux.",
    badge: "Nouveau",
  },
  {
    id: 7,
    name: "Pantalon Palazzo Taille Haute",
    category: "pantalons",
    categoryLabel: "PANTALONS",
    isNew: false,
    featuredInSlider: false,
    price: 4200,
    oldPrice: null,
    image: "https://images.unsplash.com/photo-1509631179647-0177331693ae?w=600&q=80",
    sizes: ["S", "M", "L", "XL"],
    variants: [
      { color: "#2D2427", colorName: "Noir",  image: "https://images.unsplash.com/photo-1509631179647-0177331693ae?w=600&q=80" },
      { color: "#C4A882", colorName: "Camel", image: "https://images.unsplash.com/photo-1509631179647-0177331693ae?w=600&q=80" },
      { color: "#F5F0EB", colorName: "Crème", image: "https://images.unsplash.com/photo-1509631179647-0177331693ae?w=600&q=80" },
    ],
    description: "Pantalon large taille haute à pinces, silhouette élancée et tissu fluide.",
    badge: null,
  },
  {
    id: 8,
    name: "Jupe Plissée Midi",
    category: "pantalons",
    categoryLabel: "JUPES",
    isNew: true,
    featuredInSlider: false,
    price: 3600,
    oldPrice: 4300,
    image: "https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?w=600&q=80",
    sizes: ["S", "M", "L", "XL"],
    variants: [
      { color: "#B55D73", colorName: "Vieux rose", image: "https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?w=600&q=80" },
      { color: "#EAE4F2", colorName: "Lavande",    image: "https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?w=600&q=80" },
      { color: "#2D2427", colorName: "Noir",       image: "https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?w=600&q=80" },
    ],
    description: "Jupe midi plissée à taille élastique confortable, mouvement aérien et chic.",
    badge: "Nouveau",
  },
];

// Modèles affichés dans le Slider Principal (1 seule photo principale par modèle)
export const SLIDER_PRODUCTS = PRODUCTS.filter(p => p.featuredInSlider);

// Produits marqués "Nouveautés"
export const NEW_PRODUCTS = PRODUCTS.filter(p => p.isNew).map(p => ({ ...p, category: "nouveautes" }));
