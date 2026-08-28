import React, { useEffect, useState } from 'react';
import { adminOrdersAPI } from '../../services/api';
import { formatPrice } from '../../utils/format';
import OrderStatusBadge from '../../components/OrderStatusBadge';
import { orderStatusMeta } from '../../utils/orderStatus';

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTab, setSelectedTab] = useState('all');
  const [selectedOrders, setSelectedOrders] = useState(new Set());
  const [showModal, setShowModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [updatingOrderId, setUpdatingOrderId] = useState(null);

  const statusTabs = [
    { key: 'all', label: 'Toutes', status: null },
    { key: 'pending', label: 'En attente', status: 'pending' },
    { key: 'confirmed', label: 'Confirmées', status: 'confirmed' },
    { key: 'preparing', label: 'En préparation', status: 'preparing' },
    { key: 'ready', label: 'Prêtes', status: 'ready' },
    { key: 'delivered', label: 'Livrées', status: 'delivered' },
    { key: 'cancelled', label: 'Annulées', status: 'cancelled' }
  ];

  useEffect(() => {
    fetchOrders();
  }, []);

  useEffect(() => {
    filterOrders();
  }, [orders, selectedTab, searchQuery]);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const response = await adminOrdersAPI.getAll();
      setOrders(response.data || []);
    } catch (error) {
      setErrorMessage('La mise à jour a échoué. La commande reste inchangée.');
      console.error('Erreur:', error);
      setUpdatingOrderId(null);
    } finally {
      setLoading(false);
    }
  };

  const filterOrders = () => {
    let filtered = orders;

    if (selectedTab !== 'all') {
      const tab = statusTabs.find(t => t.key === selectedTab);
      filtered = filtered.filter(order => order.status === tab?.status);
    }

    if (searchQuery) {
      filtered = filtered.filter(order =>
        order.id.toString().includes(searchQuery) ||
        `${order.first_name} ${order.last_name}`.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    setFilteredOrders(filtered);
  };

  const handleStatusChange = async (orderId, newStatus) => {
    setUpdatingOrderId(orderId);
    setErrorMessage('');
    try {
      await adminOrdersAPI.updateStatus(orderId, newStatus);
      fetchOrders();
      setUpdatingOrderId(null);
    } catch (error) {
      setErrorMessage('La mise à jour a échoué. La commande reste inchangée.');
      setUpdatingOrderId(null);
      console.error('Erreur:', error);
    }
  };

  const nextStatus = (status) => ({ pending: 'confirmed', confirmed: 'preparing', preparing: 'ready', ready: 'delivered' })[status];

  const handleBulkStatusChange = async (newStatus) => {
    if (selectedOrders.size === 0) return;
    if (!window.confirm(`Changer le statut de ${selectedOrders.size} commandes?`)) return;

    try {
      await Promise.all(
        Array.from(selectedOrders).map(id => adminOrdersAPI.updateStatus(id, newStatus))
      );
      setSelectedOrders(new Set());
      fetchOrders();
    } catch (error) {
      console.error('Erreur:', error);
      alert('Erreur lors de la mise à jour en masse');
    }
  };

  const toggleSelectOrder = (orderId) => {
    const newSelected = new Set(selectedOrders);
    if (newSelected.has(orderId)) {
      newSelected.delete(orderId);
    } else {
      newSelected.add(orderId);
    }
    setSelectedOrders(newSelected);
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: 'bg-[#FFF8E1] text-[#F57C00]',
      confirmed: 'bg-[#E3F2FD] text-[#1976D2]',
      preparing: 'bg-[#F3E5F5] text-[#7B1FA2]',
      ready: 'bg-[#E8F5E9] text-[#388E3C]',
      delivered: 'bg-[#E0F2F1] text-[#00796B]',
      cancelled: 'bg-[#FFEBEE] text-[#C62828]'
    };
    return colors[status] || colors.pending;
  };

  const getTabCount = (tabKey) => {
    if (tabKey === 'all') return orders.length;
    const tab = statusTabs.find(t => t.key === tabKey);
    return orders.filter(order => order.status === tab?.status).length;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-[#E76F51] border-t-transparent mb-4"></div>
          <p className="text-gray-600">Chargement des commandes...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading font-bold text-3xl text-[#091d2e]">Gestion des Commandes</h1>
          <p className="text-gray-600 text-sm mt-1">Gérez et suivez le statut de toutes vos commandes en cours.</p>
        </div>
        <button
          className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium flex items-center gap-2"
        >
          <span className="material-symbols-outlined">download</span>
          Exporter
        </button>
      </div>

      {/* Tabs */}
      {errorMessage && <div role="alert" className="rounded-xl border border-error/20 bg-error-container px-4 py-3 text-sm font-medium text-on-error-container">{errorMessage}</div>}
      <div className="bg-white rounded-xl border border-gray-100 p-2 flex gap-2 overflow-x-auto">
        {statusTabs.map(tab => (
          <button
            key={tab.key}
            onClick={() => setSelectedTab(tab.key)}
            className={`px-4 py-2 rounded-lg font-medium whitespace-nowrap transition-colors ${
              selectedTab === tab.key
                ? 'bg-[#E3F2FD] text-[#1976D2]'
                : 'text-gray-600 hover:bg-gray-50'
            }`}
          >
            {tab.label} <span className="text-xs ml-1">({getTabCount(tab.key)})</span>
          </button>
        ))}
      </div>

      {/* Bulk Actions */}
      {selectedOrders.size > 0 && (
        <div className="bg-[#E76F51] text-white rounded-xl p-4 flex items-center justify-between shadow-lg">
          <p className="font-medium">{selectedOrders.size} commande(s) sélectionnée(s)</p>
          <div className="flex gap-2">
            <button
              onClick={() => handleBulkStatusChange('confirmed')}
              className="px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg transition-colors"
            >
              Marquer comme prêtes
            </button>
            <button
              onClick={() => setSelectedOrders(new Set())}
              className="px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg transition-colors"
            >
              Annuler
            </button>
          </div>
        </div>
      )}

      {/* Search */}
      <div className="relative">
        <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">search</span>
        <input
          type="text"
          placeholder="Rechercher une commande..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-12 pr-4 py-3 bg-white border border-gray-200 rounded-lg focus:border-[#E76F51] focus:outline-none focus:ring-2 focus:ring-[#E76F51]/20"
        />
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
        {filteredOrders.length === 0 ? (
          <div className="text-center py-12">
            <span className="material-symbols-outlined text-5xl text-gray-300 mb-2">receipt_long</span>
            <p className="text-gray-600 font-medium">Aucune commande trouvée</p>
          </div>
        ) : (
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left py-4 px-4 font-semibold text-gray-600 text-xs uppercase w-12">
                  <input
                    type="checkbox"
                    checked={selectedOrders.size === filteredOrders.length}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSelectedOrders(new Set(filteredOrders.map(o => o.id)));
                      } else {
                        setSelectedOrders(new Set());
                      }
                    }}
                    className="w-4 h-4 accent-[#E76F51]"
                  />
                </th>
                <th className="text-left py-4 px-4 font-semibold text-gray-600 text-xs uppercase"># Commande</th>
                <th className="text-left py-4 px-4 font-semibold text-gray-600 text-xs uppercase">Client</th>
                <th className="text-left py-4 px-4 font-semibold text-gray-600 text-xs uppercase">Montant</th>
                <th className="text-left py-4 px-4 font-semibold text-gray-600 text-xs uppercase">Plats</th>
                <th className="text-left py-4 px-4 font-semibold text-gray-600 text-xs uppercase">Statut</th>
                <th className="text-left py-4 px-4 font-semibold text-gray-600 text-xs uppercase">Date</th>
                <th className="text-center py-4 px-4 font-semibold text-gray-600 text-xs uppercase">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.map(order => (
                <tr key={order.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                  <td className="py-4 px-4">
                    <input
                      type="checkbox"
                      checked={selectedOrders.has(order.id)}
                      onChange={() => toggleSelectOrder(order.id)}
                      className="w-4 h-4 accent-[#E76F51]"
                    />
                  </td>
                  <td className="py-4 px-4 font-semibold text-[#091d2e]">#DD-2024-{String(order.id).padStart(3, '0')}</td>
                  <td className="py-4 px-4">
                    <div>
                      <p className="font-medium text-[#091d2e]">{order.first_name} {order.last_name}</p>
                      <p className="text-xs text-gray-500">{order.phone}</p>
                    </div>
                  </td>
                  <td className="py-4 px-4 font-semibold text-[#091d2e]">{formatPrice(order.total_cents)}</td>
                  <td className="py-4 px-4">
                    <span className="inline-flex items-center gap-1 bg-gray-100 text-gray-700 px-2 py-1 rounded-full text-xs">
                      <span className="material-symbols-outlined text-sm">restaurant</span>
                      {order.items?.length || 0}
                    </span>
                  </td>
                  <td className="py-4 px-4">
                    <OrderStatusBadge status={order.status} />
                    {nextStatus(order.status) && (
                      <button type="button" disabled={updatingOrderId === order.id} onClick={() => handleStatusChange(order.id, nextStatus(order.status))} className="mt-2 block text-xs font-semibold text-primary underline disabled:no-underline">
                        {updatingOrderId === order.id ? 'Mise à jour…' : `Passer à : ${orderStatusMeta(nextStatus(order.status)).label}`}
                      </button>
                    )}
                  </td>
                  <td className="py-4 px-4 text-sm text-gray-600">
                    {new Date(order.created_at).toLocaleDateString('fr-FR', {
                      day: '2-digit',
                      month: 'short',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </td>
                  <td className="py-4 px-4">
                    <div className="flex gap-2 justify-center">
                      <button
                        onClick={() => {
                          setSelectedOrder(order);
                          setShowModal(true);
                        }}
                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors text-[#1976D2]"
                        title="Voir détails"
                      >
                        <span className="material-symbols-outlined">visibility</span>
                      </button>
                      <a
                        href={`https://wa.me/${order.phone.replace(/[^0-9]/g, '')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2 hover:bg-green-50 rounded-lg transition-colors text-green-600"
                        title="Envoyer WhatsApp"
                      >
                        <span className="material-symbols-outlined">chat</span>
                      </a>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Modal */}
      {showModal && selectedOrder && (
        <OrderModal order={selectedOrder} onClose={() => setShowModal(false)} />
      )}
    </div>
  );
};

// Order Details Modal
const OrderModal = ({ order, onClose }) => {
  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="font-heading font-bold text-2xl text-[#091d2e]">
            Commande #DD-2024-{String(order.id).padStart(3, '0')}
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Client Info */}
          <div>
            <h3 className="font-semibold text-[#091d2e] mb-3">Informations Client</h3>
            <div className="bg-gray-50 rounded-lg p-4 space-y-2">
              <p className="text-sm"><span className="font-medium">Nom:</span> {order.first_name} {order.last_name}</p>
              <p className="text-sm"><span className="font-medium">Téléphone:</span> {order.phone}</p>
              <p className="text-sm"><span className="font-medium">Adresse:</span> {order.delivery_address}</p>
              <p className="text-sm"><span className="font-medium">Type:</span> {order.delivery_type === 'delivery' ? 'Livraison' : 'À emporter'}</p>
            </div>
          </div>

          {/* Items */}
          <div>
            <h3 className="font-semibold text-[#091d2e] mb-3">Articles commandés</h3>
            <div className="space-y-2">
              {order.items?.map((item, index) => (
                <div key={index} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium text-[#091d2e]">{item.dish_name}</p>
                    <p className="text-xs text-gray-600">Quantité: {item.quantity}</p>
                  </div>
                  <p className="font-semibold text-[#E76F51]">{formatPrice(item.price_cents * item.quantity)}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Pricing */}
          <div className="border-t border-gray-200 pt-4">
            <div className="flex justify-between mb-2">
              <span className="text-gray-600">Sous-total</span>
              <span className="font-semibold">{formatPrice(order.subtotal_cents || order.total_cents)}</span>
            </div>
            <div className="flex justify-between mb-2">
              <span className="text-gray-600">Frais de livraison</span>
              <span className="font-semibold">{formatPrice(order.delivery_fee_cents || 0)}</span>
            </div>
            <div className="flex justify-between text-lg font-bold border-t border-gray-200 pt-2 mt-2">
              <span>Total</span>
              <span className="text-[#E76F51]">{formatPrice(order.total_cents)}</span>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
            >
              Fermer
            </button>
            <a
              href={`https://wa.me/${order.phone.replace(/[^0-9]/g, '')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 px-6 py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors font-medium flex items-center justify-center gap-2"
            >
              <span className="material-symbols-outlined">chat</span>
              Envoyer WhatsApp
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Orders;
