// ============================================================
//  App.jsx — Racine de l'application OVERESTING WOMEN
// ============================================================
import { useState } from 'react';
import Header         from './components/Header';
import LookbookSlider from './components/LookbookSlider';
import Avantages      from './components/Avantages';
import Catalogue      from './components/Catalogue';
import CartDrawer     from './components/CartDrawer';
import Footer         from './components/Footer';

export default function App() {
  const [activeCategory, setActiveCategory] = useState('all');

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
        <LookbookSlider onSelectCategory={handleSelectCategory} />

        {/* 2. Avantages / Réassurance */}
        <Avantages />

        {/* 3. Catalogue vêtements féminins */}
        <Catalogue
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
