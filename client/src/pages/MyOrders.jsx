import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ordersAPI } from '../services/api';
import { useCart } from '../context/CartContext';
import { formatPrice } from '../utils/format';

const DEFAULT_ORDERS = [
  {
    id: 'CS-2024-0512',
    created_at: new Date(Date.now() - 86400000 * 3).toISOString(),
    display_date: '12 Mai 2024',
    status: 'delivered',
    total_cents: 28000,
    delivery_address: 'Boulevard d\'Anfa, Résidence Les Jardins, Casablanca',
    notes: 'Piment fort à part svp',
    items: [
      {
        id: 'item-1',
        dish_name: 'Ayimolou Royal',
        quantity: 2,
        unit_price_cents: 12000,
        image_url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAr5aS8OlDVq-bGO6Sr2t28xK9JCYieNvA5eJE3qnaG8iPvJUTt817UgxL4gFkgcoUEjrBRWpCP4Jybuhvpi5QETV6_UkFZmaH9tmCwQYnkpzk3JxTFlKxCi004UbxjtUlm--tDkyXM2AE12WmEc744lwoD4m04J4AHQh03a61CpOW2cZbfzsHsBkwC1IbuC_a539rGfyo6bTfgWyTVHSbAeGYH0X8fGMDQ5K_g0ZyUBUJOOh_WKhj9KQ'
      },
      {
        id: 'item-2',
        dish_name: 'Bissap Frais',
        quantity: 1,
        unit_price_cents: 4000,
        image_url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDb2rL2UzZJdK8UYD0kyklvj5Hdume9GQ1SavMggWl_uJvh_6hdzRQ734UH9A9Sn8qdP-maduKDt8dSPheOHQ-i1el6EKLAkktB51vDv4Ic0qYiP3ZXAk-iOLuMm_ZHxruvgKFWPF_L24cSPdMj-rB-pxTuoj9sPGaCxo33ijXMBIaLF2ApONZjPse8pIqPgLcFeTRAUP-pD8pWoyeZWJih4nwxMo7eQ_j7AJZw7i1dxSwNfBf_1_gGBA'
      }
    ]
  },
  {
    id: 'CS-2024-0545',
    created_at: new Date().toISOString(),
    display_date: "Aujourd'hui, 19:30",
    status: 'preparing',
    total_cents: 14500,
    delivery_address: 'Quartier Gauthier, Rue Jean Jaurès, Casablanca',
    notes: 'Sonnette en panne, merci d\'appeler à l\'arrivée',
    items: [
      {
        id: 'item-3',
        dish_name: 'Riz au Gras Poulet',
        quantity: 1,
        unit_price_cents: 12500,
        image_url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBA3G4VfNdF1U_pgBn5jwMRU62Zx1fZoUJD2pzvgIM9p2R0Td-RuH-v1t-nMbYohum-QfaaVHOUj25PBRxyTdVM6CF9CWwrU1W--Yhs_qlXV-VliI7Tkk_opCyPmkJixyIe2LbZYSpvNa5QywFZXn3e1pOIkC6f20WmAUh3ZmpZKCZr2aViA0DtI-JsIXGkBkR_kSMMrBwAylNg3WFEi-_h2_2MhFXPFsnJ05VPjWc5ldz4Jw3rhLj43w'
      }
    ]
  }
];

const MyOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [error, setError] = useState('');

  const { addToCart } = useCart();
  const navigate = useNavigate();

  const fetchOrders = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await ordersAPI.getMyOrders();
      setOrders(response.data || []);
    } catch {
      setError('Impossible de charger vos commandes. Vérifiez votre connexion puis réessayez.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchOrders(); }, []);

  const handleReorder = (order) => {
    if (order.items.some((item) => !item.is_available || item.options?.length)) {
      setError('Cette commande contient un plat indisponible ou des options à reconfigurer.');
      return;
    }
    if (order.items && order.items.length > 0) {
      order.items.forEach((item) => {
        addToCart(
          {
            id: item.dish_id || item.id,
            name: item.dish_name,
            price_cents: item.unit_price_cents,
            price: (item.unit_price_cents || 0) / 100
          },
          item.quantity || 1
        );
      });
      navigate('/commander');
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'delivered':
      case 'livrée':
      case 'livree':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-tertiary-fixed/30 text-tertiary font-label-md text-xs font-semibold">
            <span
              className="material-symbols-outlined text-[15px]"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              check_circle
            </span>
            Livré
          </span>
        );
      case 'preparing':
      case 'en préparation':
      case 'en_preparation':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-secondary-fixed/50 text-secondary font-label-md text-xs font-semibold">
            <span
              className="material-symbols-outlined text-[15px] animate-pulse"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              skillet
            </span>
            En préparation
          </span>
        );
      case 'shipping':
      case 'en livraison':
      case 'en_livraison':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-fixed/50 text-primary font-label-md text-xs font-semibold">
            <span className="material-symbols-outlined text-[15px]">two_wheeler</span>
            En livraison
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container text-on-surface-variant font-label-md text-xs font-semibold">
            <span className="material-symbols-outlined text-[15px]">receipt_long</span>
            Commande reçue
          </span>
        );
    }
  };

  return (
    <div className="w-full py-10 md:py-16">
      <main className="max-w-7xl mx-auto px-margin-mobile md:px-margin-desktop">
        {/* Header */}
        <header className="mb-10">
          <h1 className="font-display font-bold text-3xl md:text-5xl text-primary mb-2 tracking-tight">
            Mes Commandes
          </h1>
          <p className="font-body-lg text-body-lg text-on-surface-variant">
            Retrouvez l'historique de vos voyages culinaires.
          </p>
        </header>

        {/* Orders Grid */}
        {loading ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2" aria-label="Chargement des commandes">
            {[1, 2].map((item) => <div key={item} className="h-72 animate-pulse rounded-xl bg-surface-container" />)}
          </div>
        ) : error ? (
          <div role="alert" className="mx-auto max-w-md rounded-xl border border-error/20 bg-error-container p-8 text-center">
            <span className="material-symbols-outlined text-3xl text-on-error-container" aria-hidden="true">error</span>
            <p className="mt-3 font-semibold text-on-error-container">{error}</p>
            <button type="button" onClick={fetchOrders} className="btn-outline mt-5">Réessayer</button>
          </div>
        ) : orders.length === 0 ? (
          <div className="text-center py-16 bg-surface-container-lowest rounded-3xl border border-outline-variant/20 max-w-md mx-auto p-8 shadow-sm">
            <div className="w-16 h-16 bg-primary-container/10 text-primary rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="material-symbols-outlined text-3xl">receipt_long</span>
            </div>
            <p className="text-on-surface font-semibold text-lg mb-2">
              Aucune commande passée
            </p>
            <p className="text-on-surface-variant text-sm mb-6">
              Vous n'avez pas encore passé de commande chez Darna Délices.
            </p>
            <Link to="/menu" className="btn-primary inline-block">
              Découvrir la carte
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
            {orders.map((order) => {
              const orderRef = order.id.toString().startsWith('#')
                ? order.id
                : `#${order.id}`;
              const dateText =
                order.display_date ||
                new Date(order.created_at || Date.now()).toLocaleDateString('fr-MA', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric'
                });

              const totalDisplay = order.total_cents
                ? formatPrice(order.total_cents)
                : `${order.total_price || 0} DH`;

              return (
                <article
                  key={order.id}
                  className="bg-surface-container-lowest rounded-3xl p-6 shadow-[0px_4px_12px_rgba(231,111,81,0.08)] hover:shadow-[0px_12px_24px_rgba(231,111,81,0.12)] transition-all duration-300 border border-outline-variant/30 flex flex-col justify-between"
                >
                  {/* Card Header */}
                  <div className="flex justify-between items-start border-b border-outline-variant/30 pb-4 border-dashed mb-4">
                    <div>
                      <div className="font-label-md text-xs text-on-surface-variant uppercase tracking-wider mb-1 font-semibold">
                        {orderRef}
                      </div>
                      <div className="font-title-lg font-bold text-on-surface">
                        {dateText}
                      </div>
                    </div>
                    <div>{getStatusBadge(order.status)}</div>
                  </div>

                  {/* Items Summary */}
                  <div className="py-2 flex flex-col gap-3 flex-grow mb-4">
                    {order.items &&
                      order.items.map((item, idx) => (
                        <div key={item.id || idx} className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-xl bg-surface-container overflow-hidden shrink-0 border border-outline-variant/20">
                            <img
                              src={
                                item.image_url ||
                                'https://lh3.googleusercontent.com/aida-public/AB6AXuAr5aS8OlDVq-bGO6Sr2t28xK9JCYieNvA5eJE3qnaG8iPvJUTt817UgxL4gFkgcoUEjrBRWpCP4Jybuhvpi5QETV6_UkFZmaH9tmCwQYnkpzk3JxTFlKxCi004UbxjtUlm--tDkyXM2AE12WmEc744lwoD4m04J4AHQh03a61CpOW2cZbfzsHsBkwC1IbuC_a539rGfyo6bTfgWyTVHSbAeGYH0X8fGMDQ5K_g0ZyUBUJOOh_WKhj9KQ'
                              }
                              alt={item.dish_name}
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                e.target.src =
                                  'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 48 48"%3E%3Crect fill="%23f3faff" width="48" height="48"/%3E%3Ctext fill="%23a33d23" font-size="20" x="50%25" y="50%25" text-anchor="middle" dominant-baseline="middle"%3E🍲%3C/text%3E%3C/svg%3E';
                              }}
                            />
                          </div>
                          <div className="flex-grow min-w-0">
                            <div className="font-body-md text-sm font-semibold text-on-surface truncate">
                              {item.dish_name}
                            </div>
                            <div className="font-label-md text-xs text-on-surface-variant font-medium">
                              x{item.quantity}
                            </div>
                          </div>
                        </div>
                      ))}
                  </div>

                  {/* Card Footer */}
                  <div className="flex flex-col sm:flex-row justify-between items-center gap-3 pt-4 border-t border-outline-variant/30 border-dashed mt-auto">
                    <div className="font-display font-bold text-xl text-primary-container w-full sm:w-auto">
                      {totalDisplay}
                    </div>
                    <div className="flex gap-2 w-full sm:w-auto">
                      <button
                        onClick={() => setSelectedOrder(order)}
                        className="flex-1 sm:flex-none px-4 py-2 rounded-full border border-outline text-on-surface-variant hover:border-primary hover:text-primary transition-colors font-label-md text-xs text-center active:scale-95"
                      >
                        Voir détails
                      </button>
                      <button
                        onClick={() => handleReorder(order)}
                        className="flex-1 sm:flex-none px-4 py-2 rounded-full bg-primary-container text-on-primary hover:opacity-90 transition-all font-label-md text-xs text-center flex items-center justify-center gap-1.5 shadow-sm active:scale-95"
                      >
                        <span className="material-symbols-outlined text-[16px]">replay</span>
                        Commander
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Order Details Modal */}
        {selectedOrder && (
          <div className="fixed inset-0 bg-on-surface/40 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
            <div className="bg-surface-container-lowest rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 md:p-8 shadow-2xl border border-outline-variant/30">
              <div className="flex justify-between items-start mb-6 border-b border-outline-variant/30 pb-4">
                <div>
                  <h2 className="font-display font-bold text-2xl text-on-surface">
                    Commande #{selectedOrder.id}
                  </h2>
                  <p className="text-xs text-on-surface-variant mt-1">
                    {selectedOrder.display_date ||
                      new Date(selectedOrder.created_at).toLocaleString('fr-MA')}
                  </p>
                </div>
                <button
                  onClick={() => setSelectedOrder(null)}
                  className="text-on-surface-variant hover:text-primary p-1 rounded-full"
                >
                  <span className="material-symbols-outlined text-[24px]">close</span>
                </button>
              </div>

              {/* Status */}
              <div className="mb-6 flex justify-between items-center bg-surface-container p-3.5 rounded-2xl">
                <span className="font-label-md text-xs text-on-surface font-semibold">
                  Statut de livraison :
                </span>
                <div>{getStatusBadge(selectedOrder.status)}</div>
              </div>

              {/* Delivery Address */}
              <div className="mb-6">
                <h3 className="font-label-md text-xs uppercase tracking-wider text-on-surface-variant mb-1 font-bold">
                  📍 Adresse de livraison
                </h3>
                <p className="font-body-md text-sm text-on-surface bg-surface p-3 rounded-xl border border-outline-variant/30">
                  {selectedOrder.delivery_address || 'Casablanca, Maroc'}
                </p>
              </div>

              {/* Notes */}
              {selectedOrder.notes && (
                <div className="mb-6">
                  <h3 className="font-label-md text-xs uppercase tracking-wider text-on-surface-variant mb-1 font-bold">
                    📝 Instructions
                  </h3>
                  <p className="font-body-md text-sm text-on-surface bg-surface p-3 rounded-xl border border-outline-variant/30">
                    {selectedOrder.notes}
                  </p>
                </div>
              )}

              {/* Items Breakdown */}
              <div className="mb-6">
                <h3 className="font-label-md text-xs uppercase tracking-wider text-on-surface-variant mb-3 font-bold">
                  🍽️ Articles commandés
                </h3>
                <div className="space-y-2.5">
                  {selectedOrder.items &&
                    selectedOrder.items.map((item, idx) => (
                      <div
                        key={idx}
                        className="flex justify-between items-center text-sm border-b border-dashed border-outline-variant/30 pb-2"
                      >
                        <div>
                          <span className="font-semibold text-on-surface">
                            {item.dish_name}
                          </span>
                          <span className="text-on-surface-variant text-xs ml-2">
                            x{item.quantity}
                          </span>
                        </div>
                        <span className="font-bold text-primary">
                          {formatPrice((item.unit_price_cents || 0) * item.quantity)}
                        </span>
                      </div>
                    ))}
                </div>
              </div>

              {/* Total Box */}
              <div className="flex justify-between items-center pt-3 border-t border-outline-variant/30 mb-8">
                <span className="font-display font-bold text-lg text-on-surface">Total payé</span>
                <span className="font-display text-2xl font-bold text-primary">
                  {selectedOrder.total_cents
                    ? formatPrice(selectedOrder.total_cents)
                    : `${selectedOrder.total_price || 0} DH`}
                </span>
              </div>

              {/* Modal Actions */}
              <div className="flex gap-3">
                <button
                  onClick={() => setSelectedOrder(null)}
                  className="flex-1 btn-outline py-2.5 text-center text-xs"
                >
                  Fermer
                </button>
                <button
                  onClick={() => {
                    handleReorder(selectedOrder);
                    setSelectedOrder(null);
                  }}
                  className="flex-1 btn-primary py-2.5 text-center text-xs flex items-center justify-center gap-1.5"
                >
                  <span className="material-symbols-outlined text-[16px]">replay</span>
                  Commander à nouveau
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default MyOrders;
