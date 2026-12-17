// ============================================================
//  pages/admin/AdminProducts.jsx
//  Gestion des produits (/admin/produits) + upload Supabase Storage
// ============================================================
import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Upload,
  Link as LinkIcon,
  Image as ImageIcon,
  AlertCircle,
  CheckCircle2,
  Package,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { formatPrice } from '../../data/wilayas';

const STORAGE_BUCKET = 'product-images';

const EMPTY_FORM = {
  name: '',
  description: '',
  price: '',
  stock: '',
  image_url: '',
};

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');
  const [search, setSearch] = useState('');

  // Modal Ajout / Modification
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [imageMode, setImageMode] = useState('upload'); // 'upload' | 'url'
  const [uploadingImage, setUploadingImage] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  // Modal Suppression
  const [productToDelete, setProductToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const showFeedback = (msg) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(''), 3500);
  };

  const fetchProducts = useCallback(async () => {
    if (!supabase) {
      setError('Client Supabase non initialisé.');
      setLoading(false);
      return;
    }

    setLoading(true);
    setError('');

    try {
      const { data, error: queryError } = await supabase
        .from('products')
        .select('id, name, description, price, image_url, stock')
        .order('id', { ascending: false });

      if (queryError) throw queryError;
      setProducts(data || []);
    } catch (err) {
      console.error('[AdminProducts] Erreur chargement :', err);
      setError(err?.message || 'Impossible de charger les produits.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const openCreateModal = () => {
    setEditingProduct(null);
    setForm(EMPTY_FORM);
    setImageMode('upload');
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (product) => {
    setEditingProduct(product);
    setForm({
      name: product.name || '',
      description: product.description || '',
      price: product.price ?? '',
      stock: product.stock ?? '',
      image_url: product.image_url || '',
    });
    setImageMode(product.image_url ? 'url' : 'upload');
    setFormError('');
    setModalOpen(true);
  };

  const closeModal = () => {
    if (saving || uploadingImage) return;
    setModalOpen(false);
    setEditingProduct(null);
    setForm(EMPTY_FORM);
    setFormError('');
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !supabase) return;

    if (!file.type.startsWith('image/')) {
      setFormError('Veuillez sélectionner un fichier image valide (JPG, PNG, WEBP...).');
      return;
    }

    setUploadingImage(true);
    setFormError('');

    try {
      const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
      const fileName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

      const { error: uploadError } = await supabase.storage
        .from(STORAGE_BUCKET)
        .upload(fileName, file, {
          cacheControl: '3600',
          upsert: false,
        });

      if (uploadError) throw uploadError;

      const { data: urlData } = supabase.storage
        .from(STORAGE_BUCKET)
        .getPublicUrl(fileName);

      if (!urlData?.publicUrl) {
        throw new Error("Impossible de récupérer l'URL publique de l'image.");
      }

      setForm((prev) => ({ ...prev, image_url: urlData.publicUrl }));
    } catch (err) {
      console.error('[AdminProducts] Erreur upload image :', err);
      setFormError(
        err?.message ||
          `Échec de l’envoi vers le bucket "${STORAGE_BUCKET}". Vérifiez les permissions Storage.`
      );
    } finally {
      setUploadingImage(false);
      e.target.value = '';
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!supabase) return;

    const trimmedName = form.name.trim();
    const numericPrice = Number(form.price);
    const numericStock = form.stock === '' ? 0 : Number(form.stock);

    if (!trimmedName) {
      setFormError('Le nom du produit est requis.');
      return;
    }
    if (Number.isNaN(numericPrice) || numericPrice < 0) {
      setFormError('Veuillez saisir un prix valide.');
      return;
    }
    if (Number.isNaN(numericStock) || numericStock < 0) {
      setFormError('Veuillez saisir un stock valide.');
      return;
    }

    setSaving(true);
    setFormError('');

    const payload = {
      name: trimmedName,
      description: form.description.trim(),
      price: numericPrice,
      stock: numericStock,
      image_url: form.image_url.trim(),
    };

    try {
      if (editingProduct) {
        const { data, error: updateError } = await supabase
          .from('products')
          .update(payload)
          .eq('id', editingProduct.id)
          .select('id, name, description, price, image_url, stock')
          .single();

        if (updateError) throw updateError;

        setProducts((prev) =>
          prev.map((p) => (p.id === editingProduct.id ? data : p))
        );
        showFeedback('Produit modifié avec succès.');
      } else {
        const { data, error: insertError } = await supabase
          .from('products')
          .insert(payload)
          .select('id, name, description, price, image_url, stock')
          .single();

        if (insertError) throw insertError;

        setProducts((prev) => [data, ...prev]);
        showFeedback('Produit ajouté avec succès.');
      }

      setModalOpen(false);
      setEditingProduct(null);
      setForm(EMPTY_FORM);
    } catch (err) {
      console.error('[AdminProducts] Erreur sauvegarde :', err);
      setFormError(err?.message || 'Erreur lors de l’enregistrement du produit.');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!productToDelete || !supabase) return;
    setDeleting(true);
    setError('');

    try {
      const { error: deleteError } = await supabase
        .from('products')
        .delete()
        .eq('id', productToDelete.id);

      if (deleteError) throw deleteError;

      setProducts((prev) => prev.filter((p) => p.id !== productToDelete.id));
      setProductToDelete(null);
      showFeedback('Produit supprimé.');
    } catch (err) {
      console.error('[AdminProducts] Erreur suppression :', err);
      setError(err?.message || 'Impossible de supprimer ce produit.');
      setProductToDelete(null);
    } finally {
      setDeleting(false);
    }
  };

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        String(p.name || '').toLowerCase().includes(q) ||
        String(p.description || '').toLowerCase().includes(q)
    );
  }, [products, search]);

  return (
    <div className="space-y-6">
      {/* ── En-tête de page ── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.2em] text-rose-deep">
            Catalogue
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-charcoal mt-0.5">
            Produits ({products.length})
          </h1>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="btn-primary inline-flex items-center justify-center gap-2 self-start sm:self-auto"
        >
          <Plus size={18} />
          <span>Ajouter un produit</span>
        </button>
      </div>

      {/* ── Recherche ── */}
      <div className="relative max-w-md">
        <Search
          size={17}
          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-charcoal/40 pointer-events-none"
        />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Rechercher un produit..."
          className="form-input pl-10"
        />
      </div>

      {/* ── Notifications ── */}
      {error && (
        <div className="flex items-start gap-2.5 bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm font-sans">
          <AlertCircle size={18} className="flex-shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {feedback && (
        <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-xl px-4 py-3 text-sm font-sans">
          <CheckCircle2 size={18} className="flex-shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      {/* ── Liste des produits ── */}
      {loading ? (
        <div className="bg-white rounded-2xl shadow-card border border-rose-pastel/40 p-12 flex flex-col items-center justify-center gap-3">
          <div className="w-10 h-10 rounded-full border-2 border-rose-pastel border-t-rose-deep animate-spin" />
          <p className="font-sans text-sm text-charcoal/60">Chargement des produits...</p>
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-card border border-rose-pastel/40 p-12 text-center">
          <Package size={36} className="mx-auto text-rose-deep/40 mb-3" />
          <p className="font-serif text-xl text-charcoal">Aucun produit trouvé</p>
          <p className="font-sans text-sm text-charcoal/55 mt-1">
            {search
              ? 'Aucun produit ne correspond à votre recherche.'
              : 'Commencez par ajouter votre premier article.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredProducts.map((product) => {
            const stockCount = Number(product.stock ?? 0);
            const inStock = stockCount > 0;

            return (
              <div
                key={product.id}
                className="bg-white rounded-2xl shadow-card border border-rose-pastel/40 overflow-hidden flex flex-col transition-all duration-300 hover:shadow-soft"
              >
                {/* Image */}
                <div className="relative h-56 bg-rose-light/60 overflow-hidden">
                  {product.image_url ? (
                    <img
                      src={product.image_url}
                      alt={product.name}
                      className="w-full h-full object-cover object-top"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-rose-deep/40 gap-2">
                      <ImageIcon size={32} />
                      <span className="font-sans text-xs">Aucune image</span>
                    </div>
                  )}

                  <span
                    className={`absolute top-3 right-3 px-2.5 py-1 rounded-full text-[11px] font-sans font-semibold border backdrop-blur-sm ${
                      inStock
                        ? 'bg-white/90 text-emerald-700 border-emerald-200'
                        : 'bg-white/90 text-red-600 border-red-200'
                    }`}
                  >
                    {inStock ? `Stock : ${stockCount}` : 'Rupture (0)'}
                  </span>
                </div>

                {/* Contenu */}
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="font-serif text-xl font-semibold text-charcoal leading-snug line-clamp-2">
                        {product.name}
                      </h2>
                      <span className="font-sans text-base font-bold text-rose-deep whitespace-nowrap">
                        {formatPrice(Number(product.price) || 0)}
                      </span>
                    </div>

                    {product.description && (
                      <p className="font-sans text-xs text-charcoal/65 mt-2 line-clamp-2 leading-relaxed">
                        {product.description}
                      </p>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 pt-3 border-t border-rose-pastel/30">
                    <button
                      type="button"
                      onClick={() => openEditModal(product)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-rose-pastel text-charcoal hover:bg-rose-light hover:text-rose-deep font-sans text-xs font-semibold transition-colors"
                    >
                      <Pencil size={14} />
                      <span>Modifier</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setProductToDelete(product)}
                      aria-label={`Supprimer ${product.name}`}
                      className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 font-sans text-xs font-semibold transition-colors"
                    >
                      <Trash2 size={14} />
                      <span>Supprimer</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ── Modal Ajout / Modification ── */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-charcoal/50 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeModal();
          }}
        >
          <div className="bg-white rounded-2xl shadow-2xl border border-rose-pastel/50 w-full max-w-lg max-h-[90vh] flex flex-col overflow-hidden">
            {/* Header modal */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-rose-pastel/40">
              <h2 className="font-serif text-2xl font-semibold text-charcoal">
                {editingProduct ? 'Modifier le produit' : 'Nouveau produit'}
              </h2>
              <button
                type="button"
                onClick={closeModal}
                aria-label="Fermer"
                className="w-9 h-9 flex items-center justify-center rounded-xl hover:bg-rose-light text-charcoal/70 transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            {/* Formulaire */}
            <form onSubmit={handleSave} className="overflow-y-auto px-6 py-5 space-y-4">
              {formError && (
                <div className="flex items-start gap-2 bg-red-50 border border-red-200 text-red-700 rounded-xl px-3.5 py-2.5 text-xs font-sans">
                  <AlertCircle size={16} className="flex-shrink-0 mt-0.5" />
                  <span>{formError}</span>
                </div>
              )}

              <div>
                <label htmlFor="product-name" className="form-label">
                  Nom du produit *
                </label>
                <input
                  id="product-name"
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder="Ex : Robe satinée rose poudré"
                  className="form-input"
                />
              </div>

              <div>
                <label htmlFor="product-description" className="form-label">
                  Description
                </label>
                <textarea
                  id="product-description"
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                  placeholder="Matière, coupe, détails..."
                  className="form-input resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="product-price" className="form-label">
                    Prix (DA) *
                  </label>
                  <input
                    id="product-price"
                    type="number"
                    min="0"
                    step="1"
                    required
                    value={form.price}
                    onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
                    placeholder="4500"
                    className="form-input"
                  />
                </div>

                <div>
                  <label htmlFor="product-stock" className="form-label">
                    Stock *
                  </label>
                  <input
                    id="product-stock"
                    type="number"
                    min="0"
                    step="1"
                    required
                    value={form.stock}
                    onChange={(e) => setForm((f) => ({ ...f, stock: e.target.value }))}
                    placeholder="10"
                    className="form-input"
                  />
                </div>
              </div>

              {/* Image du produit : Upload ou URL */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="form-label mb-0">Image du produit</span>
                  <div className="inline-flex rounded-xl bg-cream p-1 border border-rose-pastel/50">
                    <button
                      type="button"
                      onClick={() => setImageMode('upload')}
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-sans font-medium transition-colors ${
                        imageMode === 'upload'
                          ? 'bg-rose-deep text-white'
                          : 'text-charcoal/70 hover:text-rose-deep'
                      }`}
                    >
                      <Upload size={13} />
                      <span>Ordinateur</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setImageMode('url')}
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-sans font-medium transition-colors ${
                        imageMode === 'url'
                          ? 'bg-rose-deep text-white'
                          : 'text-charcoal/70 hover:text-rose-deep'
                      }`}
                    >
                      <LinkIcon size={13} />
                      <span>URL</span>
                    </button>
                  </div>
                </div>

                {imageMode === 'upload' ? (
                  <label className="flex flex-col items-center justify-center gap-2 border-2 border-dashed border-rose-pastel rounded-xl p-5 bg-rose-light/30 hover:bg-rose-light/60 cursor-pointer transition-colors">
                    {uploadingImage ? (
                      <>
                        <div className="w-6 h-6 rounded-full border-2 border-rose-pastel border-t-rose-deep animate-spin" />
                        <span className="font-sans text-xs font-medium text-rose-deep">
                          Envoi vers Supabase Storage...
                        </span>
                      </>
                    ) : (
                      <>
                        <Upload size={22} className="text-rose-deep" />
                        <span className="font-sans text-xs font-medium text-charcoal">
                          Cliquez pour choisir une image depuis votre ordinateur
                        </span>
                        <span className="font-sans text-[11px] text-charcoal/50">
                          Bucket : {STORAGE_BUCKET}
                        </span>
                      </>
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      disabled={uploadingImage}
                      className="hidden"
                    />
                  </label>
                ) : (
                  <input
                    type="url"
                    value={form.image_url}
                    onChange={(e) => setForm((f) => ({ ...f, image_url: e.target.value }))}
                    placeholder="https://..."
                    className="form-input"
                  />
                )}

                {form.image_url && (
                  <div className="flex items-center gap-3 bg-cream rounded-xl p-2.5 border border-rose-pastel/40">
                    <img
                      src={form.image_url}
                      alt="Aperçu"
                      className="w-14 h-16 object-cover rounded-lg border border-rose-pastel/50 flex-shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="font-sans text-[11px] font-semibold text-charcoal">
                        Aperçu de l’image
                      </p>
                      <p className="font-sans text-[11px] text-charcoal/55 truncate">
                        {form.image_url}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setForm((f) => ({ ...f, image_url: '' }))}
                      aria-label="Retirer l'image"
                      className="p-1.5 text-charcoal/45 hover:text-red-500 transition-colors"
                    >
                      <X size={16} />
                    </button>
                  </div>
                )}
              </div>

              {/* Boutons */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-rose-pastel/40">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving || uploadingImage}
                  className="btn-outline py-2.5 px-5"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={saving || uploadingImage}
                  className="btn-primary py-2.5 px-6 disabled:opacity-60"
                >
                  {saving
                    ? 'Enregistrement...'
                    : editingProduct
                    ? 'Enregistrer'
                    : 'Ajouter'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Modal Confirmation Suppression ── */}
      {productToDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-charcoal/50 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget && !deleting) setProductToDelete(null);
          }}
        >
          <div className="bg-white rounded-2xl shadow-2xl border border-rose-pastel/50 w-full max-w-sm p-6 space-y-4">
            <h3 className="font-serif text-2xl font-semibold text-charcoal">
              Supprimer le produit ?
            </h3>
            <p className="font-sans text-sm text-charcoal/70 leading-relaxed">
              Voulez-vous vraiment supprimer{' '}
              <span className="font-semibold text-charcoal">{productToDelete.name}</span> ?
              Cette action est irréversible.
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setProductToDelete(null)}
                className="btn-outline py-2 px-4"
              >
                Annuler
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleConfirmDelete}
                className="px-5 py-2.5 rounded-xl bg-red-600 text-white font-sans font-semibold text-sm hover:bg-red-700 transition-colors disabled:opacity-60"
              >
                {deleting ? 'Suppression...' : 'Supprimer'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
