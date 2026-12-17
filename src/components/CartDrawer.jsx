// ============================================================
//  components/CartDrawer.jsx
//  Tiroir latéral panier + formulaire de commande (checkout)
// ============================================================
import { useState, useEffect } from 'react';
import { X, Trash2, Plus, Minus, ChevronRight, ChevronLeft, Package, Truck, AlertCircle } from 'lucide-react';
import useCartStore from '../store/cartStore';
import { supabase } from '../lib/supabase';
import { WILAYAS, getShippingCost, formatPrice } from '../data/wilayas';

// ── Étapes du checkout ──────────────────────────────────────
const STEPS = { CART: 'cart', CHECKOUT: 'checkout', CONFIRMATION: 'confirmation' };

// ── Formulaire vide initial ─────────────────────────────────
const EMPTY_FORM = {
  fullName:      '',
  phone:         '',
  wilayaCode:    '',
  commune:       '',
  deliveryMode:  'home',  // 'home' | 'desk'
  notes:         '',
};

export default function CartDrawer() {
  const { isOpen, initialStep, closeCart, items, updateQuantity, removeItem, clearCart, getSubtotal } = useCartStore();
  const [step,           setStep]           = useState(STEPS.CART);
  const [form,           setForm]           = useState(EMPTY_FORM);
  const [errors,         setErrors]         = useState({});
  const [submitting,     setSubmitting]     = useState(false);
  const [submitError,    setSubmitError]    = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  // Synchroniser l'étape à l'ouverture du drawer
  useEffect(() => {
    if (isOpen) {
      setStep(initialStep === STEPS.CHECKOUT && items.length > 0 ? STEPS.CHECKOUT : STEPS.CART);
      setSubmitError('');
    }
  }, [isOpen, initialStep, items.length]);

  // Fermeture de l'overlay au clic extérieur
  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) closeCart();
  };

  // Calcul livraison
  const shippingCost = form.wilayaCode
    ? getShippingCost(form.wilayaCode, form.deliveryMode)
    : 0;
  const subtotal  = getSubtotal();
  const total     = subtotal + shippingCost;
  const freeShipping = subtotal >= 10000; // Livraison offerte dès 10 000 DA
  const finalShipping = freeShipping ? 0 : shippingCost;
  const finalTotal    = subtotal + finalShipping;

  // Mise à jour champs formulaire
  const handleChange = (field, value) => {
    setForm(f => ({ ...f, [field]: value }));
    if (errors[field]) setErrors(e => ({ ...e, [field]: null }));
  };

  // Validation du formulaire
  const validate = () => {
    const newErrors = {};
    if (!form.fullName.trim())  newErrors.fullName = 'Nom requis';
    if (!/^0[567]\d{8}$/.test(form.phone.replace(/\s/g, '')))
      newErrors.phone = 'Numéro invalide (ex: 0555 123 456)';
    if (!form.wilayaCode)       newErrors.wilayaCode = 'Wilaya requise';
    if (!form.commune.trim())   newErrors.commune = 'Commune requise';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Soumission de la commande vers Supabase (tables "orders" et "order_items")
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    if (!supabase) {
      setSubmitError('Service de commande indisponible : configuration Supabase manquante.');
      return;
    }

    setSubmitting(true);
    setSubmitError('');

    try {
      const selectedWilaya = WILAYAS.find(w => w.code === form.wilayaCode);
      const wilayaLabel = selectedWilaya
        ? `${selectedWilaya.code} - ${selectedWilaya.name}`
        : form.wilayaCode;

      const orderPayload = {
        customer_name:  form.fullName.trim(),
        phone:          form.phone.replace(/\s+/g, ''),
        wilaya:         wilayaLabel,
        commune:        form.commune.trim(),
        address:        form.notes.trim() || null,
        delivery_type:  form.deliveryMode,
        delivery_price: finalShipping,
        total_amount:   finalTotal,
        status:         'nouvelle',
      };

      const { data: orderData, error: orderError } = await supabase
        .from('orders')
        .insert([orderPayload])
        .select('id')
        .single();

      if (orderError) throw orderError;

      const orderItemsPayload = items.map(item => ({
        order_id:     orderData.id,
        product_id:   item.id ?? null,
        product_name: item.name,
        quantity:     item.quantity,
        price:        item.price,
        size:         item.selectedSize || null,
        color:        item.selectedColorName || item.selectedColor || null,
      }));

      const { error: itemsError } = await supabase
        .from('order_items')
        .insert(orderItemsPayload);

      if (itemsError) throw itemsError;

      setConfirmedOrder({
        id:           orderData.id,
        total:        finalTotal,
        deliveryMode: form.deliveryMode,
        fullName:     form.fullName.trim(),
        phone:        form.phone.trim(),
        commune:      form.commune.trim(),
      });
      setStep(STEPS.CONFIRMATION);
      clearCart();
    } catch (err) {
      console.error('[Checkout] Erreur enregistrement commande Supabase :', err);
      setSubmitError(
        err?.message || "Impossible d'enregistrer votre commande. Veuillez réessayer."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    // Overlay
    <div
      className="fixed inset-0 z-50 flex justify-end animate-fadeIn"
      style={{ backgroundColor: 'rgba(45, 36, 39, 0.5)', backdropFilter: 'blur(2px)' }}
      onClick={handleOverlayClick}
    >
      {/* Panel */}
      <div className="relative w-full max-w-md bg-white h-[100dvh] flex flex-col shadow-2xl overflow-hidden">

        {/* ── Header du drawer ── */}
        <div className="flex items-center justify-between px-4 sm:px-5 py-3.5 sm:py-4 border-b border-rose-pastel/40 flex-shrink-0">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            {step === STEPS.CHECKOUT && (
              <button
                type="button"
                onClick={() => setStep(STEPS.CART)}
                aria-label="Retour au panier"
                className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl hover:bg-rose-pastel/40 hover:text-rose-deep transition-colors"
              >
                <ChevronLeft size={20} />
              </button>
            )}
            <h2 className="font-serif text-xl font-semibold text-charcoal truncate">
              {step === STEPS.CART         && 'Mon Panier'}
              {step === STEPS.CHECKOUT     && 'Finaliser la commande'}
              {step === STEPS.CONFIRMATION && 'Commande confirmée !'}
            </h2>
          </div>
          <button
            type="button"
            onClick={closeCart}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center hover:bg-rose-pastel/50 rounded-xl transition-colors flex-shrink-0"
            aria-label="Fermer"
          >
            <X size={20} className="text-charcoal" />
          </button>
        </div>

        {/* ── ÉTAPE 1 : Panier ── */}
        {step === STEPS.CART && (
          <>
            {/* Liste articles */}
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
              {items.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full gap-4 py-16">
                  <div className="w-20 h-20 rounded-full bg-rose-light flex items-center justify-center">
                    <Package size={36} className="text-rose-deep/50" />
                  </div>
                  <p className="font-serif text-xl text-charcoal/60">Votre panier est vide</p>
                  <button onClick={closeCart} className="btn-primary">
                    Explorer la boutique
                  </button>
                </div>
              ) : (
                items.map(item => (
                  <div key={item.cartItemId} className="flex gap-3 bg-rose-light/40 rounded-2xl p-3">
                    {/* Image */}
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-20 h-24 object-cover object-top rounded-xl flex-shrink-0"
                    />
                    {/* Infos */}
                    <div className="flex-1 min-w-0">
                      <p className="font-serif text-sm font-semibold text-charcoal line-clamp-2 leading-tight">
                        {item.name}
                      </p>
                      {/* Options */}
                      <div className="flex flex-wrap gap-1.5 mt-1">
                        {item.selectedSize && (
                          <span className="text-[10px] bg-white border border-rose-pastel rounded px-1.5 py-0.5 text-charcoal/70">
                            Taille {item.selectedSize}
                          </span>
                        )}
                        {item.selectedColor && (
                          <span className="flex items-center gap-1 text-[10px] bg-white border border-rose-pastel rounded px-1.5 py-0.5 text-charcoal/70">
                            <span className="w-2.5 h-2.5 rounded-full border border-gray-200" style={{ backgroundColor: item.selectedColor }} />
                            {item.selectedColorName}
                          </span>
                        )}
                      </div>
                      {/* Prix + quantité */}
                      <div className="flex items-center justify-between mt-2">
                        <p className="font-sans text-sm font-bold text-rose-deep">
                          {formatPrice(item.price * item.quantity)}
                        </p>
                        {/* Contrôle quantité */}
                        <div className="flex items-center gap-1 bg-white border border-rose-pastel rounded-xl">
                          <button
                            type="button"
                            aria-label="Diminuer la quantité"
                            onClick={() => updateQuantity(item.cartItemId, item.quantity - 1)}
                            className="min-w-[34px] min-h-[34px] flex items-center justify-center hover:text-rose-deep transition-colors"
                          >
                            <Minus size={14} />
                          </button>
                          <span className="font-sans text-sm font-semibold w-5 text-center">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            aria-label="Augmenter la quantité"
                            onClick={() => updateQuantity(item.cartItemId, item.quantity + 1)}
                            className="min-w-[34px] min-h-[34px] flex items-center justify-center hover:text-rose-deep transition-colors"
                          >
                            <Plus size={14} />
                          </button>
                        </div>
                      </div>
                    </div>
                    {/* Supprimer */}
                    <button
                      type="button"
                      aria-label="Supprimer l'article"
                      onClick={() => removeItem(item.cartItemId)}
                      className="min-w-[36px] min-h-[36px] flex items-center justify-center text-charcoal/40 hover:text-red-500 transition-colors self-start"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                ))
              )}
            </div>

            {/* Résumé + bouton commander */}
            {items.length > 0 && (
              <div className="border-t border-rose-pastel/40 px-5 py-5 space-y-3">
                <div className="flex justify-between font-sans text-sm text-charcoal/70">
                  <span>Sous-total</span>
                  <span className="font-semibold text-charcoal">{formatPrice(subtotal)}</span>
                </div>
                <div className="flex justify-between font-sans text-xs text-charcoal/50">
                  <span>Livraison</span>
                  <span>Calculée à l'étape suivante</span>
                </div>
                {subtotal >= 8000 && !freeShipping && (
                  <div className="bg-green-50 border border-green-200 rounded-xl px-3 py-2 text-xs text-green-700 font-sans">
                    🎉 Plus que {formatPrice(10000 - subtotal)} pour la livraison offerte !
                  </div>
                )}
                {freeShipping && (
                  <div className="bg-green-50 border border-green-200 rounded-xl px-3 py-2 text-xs text-green-700 font-sans font-semibold">
                    ✓ Livraison gratuite appliquée
                  </div>
                )}
                <button
                  onClick={() => setStep(STEPS.CHECKOUT)}
                  className="btn-primary w-full flex items-center justify-center gap-2 py-3.5 text-base"
                >
                  Passer la commande
                  <ChevronRight size={18} />
                </button>
              </div>
            )}
          </>
        )}

        {/* ── ÉTAPE 2 : Checkout ── */}
        {step === STEPS.CHECKOUT && (
          <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto flex flex-col">
            <div className="flex-1 px-5 py-4 space-y-5">

              {/* Récap panier compact */}
              <div className="bg-rose-light/40 rounded-2xl p-4">
                <p className="font-sans text-xs font-semibold text-charcoal/60 mb-2">
                  Votre commande ({items.reduce((s, i) => s + i.quantity, 0)} articles)
                </p>
                {items.map(item => (
                  <div key={item.cartItemId} className="flex justify-between text-xs font-sans py-1">
                    <span className="text-charcoal truncate pr-2">
                      {item.name} ×{item.quantity}
                      {item.selectedSize && <span className="text-charcoal/50"> ({item.selectedSize})</span>}
                    </span>
                    <span className="font-semibold text-charcoal flex-shrink-0">
                      {formatPrice(item.price * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              {/* Informations personnelles */}
              <fieldset>
                <legend className="font-serif text-base font-semibold text-charcoal mb-3">
                  Vos coordonnées
                </legend>
                <div className="space-y-3">
                  {/* Nom complet */}
                  <div>
                    <label className="form-label">Nom complet *</label>
                    <input
                      type="text"
                      placeholder="Prénom Nom"
                      value={form.fullName}
                      onChange={e => handleChange('fullName', e.target.value)}
                      className={`form-input ${errors.fullName ? 'border-red-400 focus:ring-red-300' : ''}`}
                    />
                    {errors.fullName && <p className="text-xs text-red-500 mt-1">{errors.fullName}</p>}
                  </div>
                  {/* Téléphone */}
                  <div>
                    <label className="form-label">Numéro de téléphone *</label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-sans text-sm text-charcoal/60 select-none">
                        🇩🇿 +213
                      </span>
                      <input
                        type="tel"
                        inputMode="numeric"
                        placeholder="0555 123 456"
                        value={form.phone}
                        onChange={e => handleChange('phone', e.target.value)}
                        className={`form-input pl-24 ${errors.phone ? 'border-red-400 focus:ring-red-300' : ''}`}
                      />
                    </div>
                    {errors.phone && <p className="text-xs text-red-500 mt-1">{errors.phone}</p>}
                  </div>
                </div>
              </fieldset>

              {/* Adresse de livraison */}
              <fieldset>
                <legend className="font-serif text-base font-semibold text-charcoal mb-3">
                  Adresse de livraison
                </legend>
                <div className="space-y-3">
                  {/* Wilaya */}
                  <div>
                    <label className="form-label">Wilaya *</label>
                    <select
                      value={form.wilayaCode}
                      onChange={e => handleChange('wilayaCode', e.target.value)}
                      className={`form-input ${errors.wilayaCode ? 'border-red-400 focus:ring-red-300' : ''}`}
                    >
                      <option value="">— Sélectionner une wilaya —</option>
                      {WILAYAS.map(w => (
                        <option key={w.code} value={w.code}>
                          {w.code} - {w.name}
                        </option>
                      ))}
                    </select>
                    {errors.wilayaCode && <p className="text-xs text-red-500 mt-1">{errors.wilayaCode}</p>}
                  </div>

                  {/* Commune */}
                  <div>
                    <label className="form-label">Commune / Ville *</label>
                    <input
                      type="text"
                      placeholder="Votre commune"
                      value={form.commune}
                      onChange={e => handleChange('commune', e.target.value)}
                      className={`form-input ${errors.commune ? 'border-red-400 focus:ring-red-300' : ''}`}
                    />
                    {errors.commune && <p className="text-xs text-red-500 mt-1">{errors.commune}</p>}
                  </div>

                  {/* Mode de livraison */}
                  <div>
                    <label className="form-label">Mode de livraison</label>
                    <div className="grid grid-cols-2 gap-3">
                      {[
                        { value: 'home', icon: <Truck size={18} />, label: 'À domicile', desc: 'Livraison chez vous' },
                        { value: 'desk', icon: <Package size={18} />, label: 'Stop Desk', desc: 'Bureau de livraison' },
                      ].map(mode => (
                        <button
                          key={mode.value}
                          type="button"
                          onClick={() => handleChange('deliveryMode', mode.value)}
                          className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border-2 text-center transition-all duration-200
                            ${form.deliveryMode === mode.value
                              ? 'border-rose-deep bg-rose-light/60 text-rose-deep'
                              : 'border-rose-pastel text-charcoal/60 hover:border-rose-deep/50'}`}
                        >
                          {mode.icon}
                          <span className="font-sans text-xs font-semibold">{mode.label}</span>
                          <span className="font-sans text-[10px] text-charcoal/50">{mode.desc}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Notes optionnelles */}
                  <div>
                    <label className="form-label">Instructions (optionnel)</label>
                    <textarea
                      placeholder="Adresse précise, instructions pour le livreur..."
                      value={form.notes}
                      onChange={e => handleChange('notes', e.target.value)}
                      rows={2}
                      className="form-input resize-none"
                    />
                  </div>
                </div>
              </fieldset>
            </div>

            {/* ── Récapitulatif final ── */}
            <div className="border-t border-rose-pastel/40 px-5 py-5 space-y-2">
              <div className="flex justify-between font-sans text-sm text-charcoal/70">
                <span>Sous-total produits</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              <div className="flex justify-between font-sans text-sm text-charcoal/70">
                <span>
                  Livraison {form.wilayaCode
                    ? `(${WILAYAS.find(w => w.code === form.wilayaCode)?.name})`
                    : ''}
                </span>
                <span className={finalShipping === 0 && form.wilayaCode ? 'text-green-600 font-semibold' : ''}>
                  {!form.wilayaCode
                    ? '—'
                    : freeShipping
                      ? 'GRATUITE 🎉'
                      : formatPrice(finalShipping)}
                </span>
              </div>
              <div className="flex justify-between font-sans text-base font-bold text-charcoal border-t border-rose-pastel/40 pt-2">
                <span>Total à payer</span>
                <span className="text-rose-deep">
                  {form.wilayaCode ? formatPrice(finalTotal) : formatPrice(subtotal) + ' + livraison'}
                </span>
              </div>
              <div className="bg-rose-light/60 rounded-xl px-3 py-2 text-xs text-charcoal/70 font-sans text-center">
                💳 Paiement à la livraison (Cash on Delivery)
              </div>

              {submitError && (
                <div className="flex items-start gap-2 bg-red-50 border border-red-200 text-red-700 rounded-xl px-3 py-2.5 text-xs font-sans">
                  <AlertCircle size={16} className="flex-shrink-0 mt-0.5" />
                  <span>{submitError}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className={`btn-primary w-full py-3.5 text-base flex items-center justify-center gap-2
                  ${submitting ? 'opacity-70 cursor-not-allowed' : ''}`}
              >
                {submitting ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                    Envoi en cours...
                  </>
                ) : (
                  <>✓ Confirmer la commande</>
                )}
              </button>
            </div>
          </form>
        )}

        {/* ── ÉTAPE 3 : Confirmation ── */}
        {step === STEPS.CONFIRMATION && (
          <div className="flex-1 flex flex-col items-center justify-center px-6 text-center gap-6">
            <div className="w-24 h-24 rounded-full bg-rose-light flex items-center justify-center">
              <span className="text-5xl">🛍️</span>
            </div>
            <div>
              <h3 className="font-serif text-2xl font-semibold text-charcoal mb-2">
                Commande confirmée !
              </h3>
              <p className="font-sans text-sm text-charcoal/60 leading-relaxed">
                Merci <strong className="text-charcoal">{confirmedOrder?.fullName || form.fullName}</strong> ! Votre commande
                a bien été enregistrée. Notre équipe vous contactera au{' '}
                <strong className="text-rose-deep">{confirmedOrder?.phone || form.phone}</strong> pour confirmer
                la livraison à <strong className="text-charcoal">{confirmedOrder?.commune || form.commune}</strong>.
              </p>
            </div>
            <div className="bg-rose-light/60 rounded-2xl px-6 py-4 w-full text-left space-y-1">
              <p className="font-sans text-xs text-charcoal/60">
                Récapitulatif{confirmedOrder?.id ? ` • #${String(confirmedOrder.id).slice(0, 8)}` : ''}
              </p>
              <div className="flex justify-between font-sans text-sm font-semibold text-charcoal">
                <span>Total payé à la livraison</span>
                <span className="text-rose-deep">{formatPrice(confirmedOrder?.total ?? finalTotal)}</span>
              </div>
              <div className="flex justify-between font-sans text-xs text-charcoal/60">
                <span>Mode de livraison</span>
                <span>{(confirmedOrder?.deliveryMode || form.deliveryMode) === 'home' ? 'À domicile' : 'Stop Desk'}</span>
              </div>
            </div>
            <button onClick={closeCart} className="btn-primary w-full py-3.5">
              Continuer mes achats
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
