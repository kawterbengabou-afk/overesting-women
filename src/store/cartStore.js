// ============================================================
//  store/cartStore.js
//  Gestion du panier avec Zustand
// ============================================================
import { create } from 'zustand';

const useCartStore = create((set, get) => ({
  // État du panier
  items: [],
  isOpen: false,
  initialStep: 'cart',

  // Ouvrir / fermer le tiroir panier
  openCart: () => set({ isOpen: true, initialStep: 'cart' }),
  openCheckout: () => set({ isOpen: true, initialStep: 'checkout' }),
  closeCart: () => set({ isOpen: false, initialStep: 'cart' }),
  toggleCart: () => set(state => ({ isOpen: !state.isOpen, initialStep: 'cart' })),

  // Ajouter un article au panier
  addItem: (product, options = {}) => {
    const { size, color, colorName } = options;
    const cartItemId = `${product.id}-${size || 'unique'}-${color || 'unique'}`;

    set(state => {
      const existing = state.items.find(i => i.cartItemId === cartItemId);
      if (existing) {
        return {
          items: state.items.map(i =>
            i.cartItemId === cartItemId
              ? { ...i, quantity: i.quantity + 1 }
              : i
          ),
        };
      }
      return {
        items: [
          ...state.items,
          {
            cartItemId,
            ...product,
            selectedSize: size || null,
            selectedColor: color || null,
            selectedColorName: colorName || null,
            quantity: 1,
          },
        ],
      };
    });
  },

  // Modifier la quantité d'un article
  updateQuantity: (cartItemId, quantity) => {
    if (quantity < 1) {
      get().removeItem(cartItemId);
      return;
    }
    set(state => ({
      items: state.items.map(i =>
        i.cartItemId === cartItemId ? { ...i, quantity } : i
      ),
    }));
  },

  // Supprimer un article
  removeItem: (cartItemId) => {
    set(state => ({
      items: state.items.filter(i => i.cartItemId !== cartItemId),
    }));
  },

  // Vider le panier
  clearCart: () => set({ items: [] }),

  // Nombre total d'articles
  getTotalItems: () => {
    return get().items.reduce((sum, item) => sum + item.quantity, 0);
  },

  // Sous-total des produits
  getSubtotal: () => {
    return get().items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  },
}));

export default useCartStore;
