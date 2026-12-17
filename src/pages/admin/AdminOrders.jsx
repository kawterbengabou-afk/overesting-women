// ============================================================
//  pages/admin/AdminOrders.jsx
//  Gestion des commandes (/admin/commandes)
// ============================================================
import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Search,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  Phone,
  MapPin,
  Truck,
  Package,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { formatPrice } from '../../data/wilayas';

const ORDER_STATUSES = ['nouvelle', 'confirmée', 'expédiée', 'livrée'];

const STATUS_META = {
  nouvelle: {
    label: 'Nouvelle',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
    next: 'confirmée',
    nextLabel: 'Confirmer',
  },
  confirmée: {
    label: 'Confirmée',
    badgeClass: 'bg-rose-light text-rose-deep border-rose-pastel',
    next: 'expédiée',
    nextLabel: 'Expédier',
  },
  expédiée: {
    label: 'Expédiée',
    badgeClass: 'bg-lavender text-charcoal border-purple-200',
    next: 'livrée',
    nextLabel: 'Marquer livrée',
  },
  livrée: {
    label: 'Livrée',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    next: null,
    nextLabel: null,
  },
};

function getStatusMeta(status) {
  const key = String(status || 'nouvelle').toLowerCase();
  return (
    STATUS_META[key] || {
      label: status || 'Inconnu',
      badgeClass: 'bg-gray-100 text-gray-700 border-gray-200',
      next: null,
      nextLabel: null,
    }
  );
}

function formatDate(dateString) {
  if (!dateString) return '—';
  return new Intl.DateTimeFormat('fr-FR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(dateString));
}

function formatDeliveryType(type) {
  const val = String(type || '').toLowerCase();
  if (val === 'desk' || val === 'stop_desk' || val === 'bureau') return 'Stop Desk';
  if (val === 'home' || val === 'domicile') return 'À domicile';
  return type || 'Standard';
}

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [expandedIds, setExpandedIds] = useState({});
  const [updatingId, setUpdatingId] = useState(null);

  const fetchOrders = useCallback(async () => {
    if (!supabase) {
      setError('Client Supabase non initialisé.');
      setLoading(false);
      return;
    }

    setLoading(true);
    setError('');

    try {
      const orderCols =
        'id, customer_name, customer_phone, wilaya, commune, address, delivery_type, delivery_price, total_amount, status, created_at';

      const { data, error: queryError } = await supabase
        .from('orders')
        .select(`${orderCols}, order_items(*)`)
        .order('created_at', { ascending: false });

      if (!queryError) {
        setOrders(data || []);
        return;
      }

      // Fallback si la relation PostgREST order_items n'est pas déclarée
      const { data: ordersData, error: ordersErr } = await supabase
        .from('orders')
        .select(orderCols)
        .order('created_at', { ascending: false });

      if (ordersErr) throw ordersErr;

      const { data: itemsData, error: itemsErr } = await supabase
        .from('order_items')
        .select('*');

      if (itemsErr) throw itemsErr;

      const itemsByOrder = (itemsData || []).reduce((acc, item) => {
        const key = item.order_id;
        if (!acc[key]) acc[key] = [];
        acc[key].push(item);
        return acc;
      }, {});

      setOrders(
        (ordersData || []).map((o) => ({
          ...o,
          order_items: itemsByOrder[o.id] || [],
        }))
      );
    } catch (err) {
      console.error('[AdminOrders] Erreur chargement :', err);
      setError(err?.message || 'Impossible de charger les commandes.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const handleStatusChange = async (orderId, newStatus) => {
    if (!supabase) return;
    setUpdatingId(orderId);
    setError('');
    setFeedback('');

    try {
      const { error: updateError } = await supabase
        .from('orders')
        .update({ status: newStatus })
        .eq('id', orderId);

      if (updateError) throw updateError;

      setOrders((prev) =>
        prev.map((order) => (order.id === orderId ? { ...order, status: newStatus } : order))
      );
      setFeedback(`Statut mis à jour : ${getStatusMeta(newStatus).label}`);
      setTimeout(() => setFeedback(''), 3000);
    } catch (err) {
      console.error('[AdminOrders] Erreur mise à jour statut :', err);
      setError(err?.message || 'Erreur lors de la mise à jour du statut.');
    } finally {
      setUpdatingId(null);
    }
  };

  const toggleExpand = (id) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const counts = useMemo(() => {
    const map = { all: orders.length, nouvelle: 0, confirmée: 0, expédiée: 0, livrée: 0 };
    orders.forEach((o) => {
      const s = String(o.status || 'nouvelle').toLowerCase();
      if (map[s] !== undefined) map[s] += 1;
    });
    return map;
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((order) => {
      const s = String(order.status || 'nouvelle').toLowerCase();
      if (statusFilter !== 'all' && s !== statusFilter) return false;
      if (!q) return true;
      return (
        String(order.id).toLowerCase().includes(q) ||
        String(order.customer_name || '').toLowerCase().includes(q) ||
        String(order.customer_phone || '').toLowerCase().includes(q) ||
        String(order.wilaya || '').toLowerCase().includes(q) ||
        String(order.commune || '').toLowerCase().includes(q)
      );
    });
  }, [orders, search, statusFilter]);

  return (
    <div className="space-y-6">
      {/* ── En-tête de page ── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.2em] text-rose-deep">
            Suivi des ventes
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-charcoal mt-0.5">
            Commandes
          </h1>
        </div>

        <button
          type="button"
          onClick={fetchOrders}
          disabled={loading}
          className="btn-outline inline-flex items-center justify-center gap-2 py-2.5 px-4 self-start sm:self-auto"
        >
          <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          <span>Actualiser</span>
        </button>
      </div>

      {/* ── Filtres par statut ── */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setStatusFilter('all')}
          className={`px-4 py-2 rounded-xl font-sans text-xs font-semibold border transition-all ${
            statusFilter === 'all'
              ? 'bg-rose-deep text-white border-rose-deep shadow-btn'
              : 'bg-white text-charcoal/75 border-rose-pastel/60 hover:border-rose-deep'
          }`}
        >
          Toutes ({counts.all})
        </button>

        {ORDER_STATUSES.map((st) => {
          const meta = getStatusMeta(st);
          const active = statusFilter === st;
          return (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-4 py-2 rounded-xl font-sans text-xs font-semibold border transition-all ${
                active
                  ? 'bg-rose-deep text-white border-rose-deep shadow-btn'
                  : 'bg-white text-charcoal/75 border-rose-pastel/60 hover:border-rose-deep'
              }`}
            >
              {meta.label} ({counts[st] || 0})
            </button>
          );
        })}
      </div>

      {/* ── Barre de recherche ── */}
      <div className="relative max-w-md">
        <Search
          size={17}
          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-charcoal/40 pointer-events-none"
        />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Rechercher par client, téléphone, wilaya..."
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

      {/* ── Liste des commandes ── */}
      {loading ? (
        <div className="bg-white rounded-2xl shadow-card border border-rose-pastel/40 p-12 flex flex-col items-center justify-center gap-3">
          <div className="w-10 h-10 rounded-full border-2 border-rose-pastel border-t-rose-deep animate-spin" />
          <p className="font-sans text-sm text-charcoal/60">Chargement des commandes...</p>
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-card border border-rose-pastel/40 p-12 text-center">
          <Package size={36} className="mx-auto text-rose-deep/40 mb-3" />
          <p className="font-serif text-xl text-charcoal">Aucune commande trouvée</p>
          <p className="font-sans text-sm text-charcoal/55 mt-1">
            {search || statusFilter !== 'all'
              ? 'Essayez de modifier vos filtres de recherche.'
              : 'Les nouvelles commandes apparaîtront ici.'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order) => {
            const meta = getStatusMeta(order.status);
            const items = order.order_items || [];
            const isExpanded = !!expandedIds[order.id];
            const isUpdating = updatingId === order.id;

            return (
              <div
                key={order.id}
                className="bg-white rounded-2xl shadow-card border border-rose-pastel/40 overflow-hidden transition-shadow hover:shadow-soft"
              >
                {/* Résumé principal */}
                <div className="p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="space-y-2 min-w-0">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-sans text-xs font-semibold text-charcoal/50">
                        #{String(order.id).slice(0, 8)}
                      </span>
                      <span
                        className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-sans font-semibold border ${meta.badgeClass}`}
                      >
                        {meta.label}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-sans text-charcoal/55">
                        <Clock size={13} />
                        {formatDate(order.created_at)}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                      <h2 className="font-serif text-xl font-semibold text-charcoal">
                        {order.customer_name || 'Client sans nom'}
                      </h2>
                      <a
                        href={`tel:${order.customer_phone}`}
                        className="inline-flex items-center gap-1.5 text-sm font-sans font-medium text-rose-deep hover:underline"
                      >
                        <Phone size={14} />
                        {order.customer_phone || '—'}
                      </a>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-sans text-charcoal/70">
                      <span className="inline-flex items-center gap-1">
                        <MapPin size={13} className="text-rose-deep" />
                        {order.wilaya || '—'}
                        {order.commune ? `, ${order.commune}` : ''}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Truck size={13} className="text-rose-deep" />
                        {formatDeliveryType(order.delivery_type)} (
                        {formatPrice(Number(order.delivery_price) || 0)})
                      </span>
                    </div>
                  </div>

                  {/* Montant + Contrôles statut */}
                  <div className="flex flex-col sm:flex-row sm:items-center gap-3 lg:flex-shrink-0 pt-3 lg:pt-0 border-t lg:border-t-0 border-rose-pastel/30">
                    <div className="sm:text-right sm:mr-2">
                      <p className="font-sans text-[11px] uppercase tracking-wider text-charcoal/50">
                        Total
                      </p>
                      <p className="font-serif text-2xl font-bold text-rose-deep">
                        {formatPrice(Number(order.total_amount) || 0)}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        aria-label={`Statut de la commande ${order.id}`}
                        value={String(order.status || 'nouvelle').toLowerCase()}
                        disabled={isUpdating}
                        onChange={(e) => handleStatusChange(order.id, e.target.value)}
                        className="border border-rose-pastel rounded-xl px-3 py-2 text-xs font-sans font-semibold text-charcoal bg-cream focus:outline-none focus:ring-2 focus:ring-rose-deep disabled:opacity-50"
                      >
                        {ORDER_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {getStatusMeta(st).label}
                          </option>
                        ))}
                      </select>

                      {meta.next && (
                        <button
                          type="button"
                          disabled={isUpdating}
                          onClick={() => handleStatusChange(order.id, meta.next)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-deep text-white font-sans text-xs font-semibold hover:bg-rose-hover transition-colors shadow-btn disabled:opacity-50"
                        >
                          <span>{meta.nextLabel}</span>
                          <ArrowRight size={14} />
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => toggleExpand(order.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-rose-pastel/70 text-charcoal/80 hover:bg-rose-light font-sans text-xs font-medium transition-colors"
                      >
                        <span>
                          Détails ({items.length})
                        </span>
                        {isExpanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Détails : adresse + articles (order_items) */}
                {isExpanded && (
                  <div className="bg-cream/60 border-t border-rose-pastel/40 px-5 sm:px-6 py-4 space-y-4">
                    {order.address && (
                      <div className="text-xs font-sans text-charcoal/75">
                        <span className="font-semibold text-charcoal">Adresse complète : </span>
                        {order.address}
                      </div>
                    )}

                    <div>
                      <p className="font-sans text-xs font-semibold uppercase tracking-wider text-charcoal/60 mb-2.5">
                        Articles commandés
                      </p>
                      {items.length === 0 ? (
                        <p className="font-sans text-xs text-charcoal/50 italic">
                          Aucun article enregistré pour cette commande.
                        </p>
                      ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                          {items.map((item, idx) => {
                            const itemName =
                              item.product_name || item.name || `Article #${item.product_id || idx + 1}`;
                            const qty = Number(item.quantity) || 1;
                            const unitPrice = Number(item.price ?? item.unit_price ?? 0);

                            return (
                              <div
                                key={item.id || idx}
                                className="flex items-center justify-between gap-3 bg-white rounded-xl px-3.5 py-2.5 border border-rose-pastel/40"
                              >
                                <div className="min-w-0">
                                  <p className="font-serif text-sm font-semibold text-charcoal truncate">
                                    {itemName}
                                  </p>
                                  <div className="flex flex-wrap gap-2 text-[11px] font-sans text-charcoal/60 mt-0.5">
                                    <span>Qté : {qty}</span>
                                    {item.size && <span>• Taille : {item.size}</span>}
                                    {item.color && <span>• Couleur : {item.color}</span>}
                                  </div>
                                </div>
                                <span className="font-sans text-xs font-bold text-rose-deep flex-shrink-0">
                                  {formatPrice(unitPrice * qty)}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
