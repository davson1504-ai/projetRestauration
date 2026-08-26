import React, { useEffect, useState } from 'react';
import { adminOrdersAPI } from '../../services/api';
import { formatPrice, formatDateTime, translateOrderStatus, getStatusColor, formatPhone } from '../../utils/format';

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [selectedOrders, setSelectedOrders] = useState(new Set());
  const [bulkStatus, setBulkStatus] = useState('');

  useEffect(() => {
    fetchOrders();
  }, []);

  useEffect(() => {
    if (statusFilter === 'all') {
      setFilteredOrders(orders);
    } else {
      setFilteredOrders(orders.filter(o => o.status === statusFilter));
    }
  }, [statusFilter, orders]);

  const fetchOrders = async () => {
    try {
      const response = await adminOrdersAPI.getAll();
      setOrders(response.data);
      setFilteredOrders(response.data);
    } catch (err) {
      console.error('Erreur:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      await adminOrdersAPI.updateStatus(orderId, newStatus);
      await fetchOrders();
      if (selectedOrder?.id === orderId) {
        const updated = orders.find(o => o.id === orderId);
        setSelectedOrder({ ...updated, status: newStatus });
      }
    } catch (err) {
      alert('Erreur lors de la mise à jour');
    }
  };

  const handleBulkStatusUpdate = async () => {
    if (selectedOrders.size === 0 || !bulkStatus) {
      alert('Sélectionnez des commandes et un statut');
      return;
    }

    try {
      for (const orderId of selectedOrders) {
        await adminOrdersAPI.updateStatus(orderId, bulkStatus);
      }
      await fetchOrders();
      setSelectedOrders(new Set());
      setBulkStatus('');
    } catch (err) {
      alert('Erreur lors de la mise à jour en masse');
    }
  };

  const toggleOrderSelection = (orderId) => {
    const newSelected = new Set(selectedOrders);
    if (newSelected.has(orderId)) {
      newSelected.delete(orderId);
    } else {
      newSelected.add(orderId);
    }
    setSelectedOrders(newSelected);
  };

  const toggleSelectAll = () => {
    if (selectedOrders.size === filteredOrders.length) {
      setSelectedOrders(new Set());
    } else {
      setSelectedOrders(new Set(filteredOrders.map(o => o.id)));
    }
  };

  const statusOptions = [
    { value: 'all', label: 'Toutes' },
    { value: 'pending', label: 'En attente' },
    { value: 'confirmed', label: 'Confirmées' },
    { value: 'preparing', label: 'En préparation' },
    { value: 'ready', label: 'Prêtes' },
    { value: 'delivered', label: 'Livrées' },
    { value: 'cancelled', label: 'Annulées' }
  ];

  const statusActions = [
    { value: 'pending', label: 'En attente' },
    { value: 'confirmed', label: 'Confirmée' },
    { value: 'preparing', label: 'En préparation' },
    { value: 'ready', label: 'Prête' },
    { value: 'delivered', label: 'Livrée' },
    { value: 'cancelled', label: 'Annulée' }
  ];

  if (loading) {
    return (
      <div className="text-center py-16">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-terracotta border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-navy mb-1">Gestion des Commandes</h2>
          <p className="text-gray-600 text-sm">Gérez et suivez le statut de toutes vos commandes en cours.</p>
        </div>
        <div className="flex items-center space-x-3">
          <button className="btn-outline text-sm">📥 Exporter</button>
          <button className="btn-primary text-sm">➕ Nouvelle Commande</button>
        </div>
      </div>

      {/* Status Filter Tabs */}
      <div className="bg-white rounded-xl shadow-md mb-6 p-4">
        <div className="flex flex-wrap gap-2">
          {statusOptions.map((opt) => {
            const count = opt.value === 'all' ? orders.length : orders.filter(o => o.status === opt.value).length;
            return (
              <button
                key={opt.value}
                onClick={() => setStatusFilter(opt.value)}
                className={`px-4 py-2 rounded-lg font-medium text-sm transition-colors flex items-center space-x-2 ${
                  statusFilter === opt.value
                    ? 'bg-terracotta text-white'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <span>{opt.label}</span>
                <span className={`text-xs px-2 py-0.5 rounded-full ${
                  statusFilter === opt.value ? 'bg-white bg-opacity-20' : 'bg-gray-200'
                }`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Search and Filter Bar */}
      <div className="flex items-center space-x-3 mb-6">
        <div className="flex-1">
          <input
            type="text"
            placeholder="Rechercher une commande..."
            className="input-field w-full text-sm"
          />
        </div>
        <button className="btn-outline text-sm">📅 Aujourd'hui</button>
        <button className="btn-outline text-sm">⚙️</button>
      </div>

      {/* Bulk Actions */}
      {selectedOrders.size > 0 && (
        <div className="bg-terracotta bg-opacity-10 border-l-4 border-terracotta rounded-lg p-4 mb-6 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <span className="font-semibold text-navy">{selectedOrders.size} commandes sélectionnées</span>
            <select
              value={bulkStatus}
              onChange={(e) => setBulkStatus(e.target.value)}
              className="input-field text-sm w-48"
            >
              <option value="">Choisir le statut...</option>
              {statusActions.map(action => (
                <option key={action.value} value={action.value}>{action.label}</option>
              ))}
            </select>
          </div>
          <div className="flex items-center space-x-3">
            <button
              onClick={handleBulkStatusUpdate}
              className="btn-primary text-sm"
            >
              Marquer comme {bulkStatus ? statusActions.find(a => a.value === bulkStatus)?.label : 'prêtes'}
            </button>
            <button
              onClick={() => setSelectedOrders(new Set())}
              className="btn-outline text-sm"
            >
              Annuler
            </button>
          </div>
        </div>
      )}

      {/* Orders Table */}
      {filteredOrders.length === 0 ? (
        <div className="bg-white rounded-xl shadow-md p-12 text-center">
          <p className="text-gray-600">Aucune commande trouvée</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-md overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50">
                <th className="px-6 py-4 text-left">
                  <input
                    type="checkbox"
                    checked={selectedOrders.size === filteredOrders.length && filteredOrders.length > 0}
                    onChange={toggleSelectAll}
                    className="w-4 h-4 rounded"
                  />
                </th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-navy"># COMMANDE</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-navy">CLIENT</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-navy">MONTANT</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-navy">PLATS</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-navy">STATUT</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-navy">DATE</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-navy">ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.map((order) => (
                <tr key={order.id} className="border-b border-gray-200 hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">
                    <input
                      type="checkbox"
                      checked={selectedOrders.has(order.id)}
                      onChange={() => toggleOrderSelection(order.id)}
                      className="w-4 h-4 rounded"
                    />
                  </td>
                  <td className="px-6 py-4 text-sm font-semibold text-navy">#{order.id.slice(-4)}</td>
                  <td className="px-6 py-4">
                    <div className="text-sm">
                      <p className="font-medium text-navy">{order.first_name} {order.last_name}</p>
                      <p className="text-gray-600">{formatPhone(order.phone)}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm font-semibold text-terracotta">{formatPrice(order.total_cents)}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    <span className="inline-flex items-center space-x-1">
                      <span>🍽️</span>
                      <span>{order.items.length}</span>
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <select
                      value={order.status}
                      onChange={(e) => handleStatusChange(order.id, e.target.value)}
                      className={`px-3 py-1 rounded text-sm font-medium border-0 cursor-pointer ${getStatusColor(order.status)} focus:outline-none focus:ring-2 focus:ring-offset-0 focus:ring-terracotta`}
                    >
                      {statusActions.map(action => (
                        <option key={action.value} value={action.value}>{action.label}</option>
                      ))}
                    </select>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    {new Date(order.created_at).toLocaleString('fr-FR', { 
                      month: 'short', 
                      day: 'numeric', 
                      hour: '2-digit', 
                      minute: '2-digit' 
                    })}
                  </td>
                  <td className="px-6 py-4 text-sm space-x-2 flex">
                    <button
                      onClick={() => setSelectedOrder(order)}
                      className="text-navy hover:text-terracotta transition-colors"
                      title="Voir détails"
                    >
                      👁️
                    </button>
                    {order.whatsappLink && (
                      <a
                        href={order.whatsappLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-green-500 hover:text-green-700 transition-colors"
                        title="Contacter sur WhatsApp"
                      >
                        💬
                      </a>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Pagination */}
          <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between text-sm text-gray-600">
            <span>Affichage 1-{Math.min(filteredOrders.length, 3)} sur {filteredOrders.length} commandes</span>
            <div className="flex items-center space-x-2">
              <button className="btn-outline text-sm">← Précédent</button>
              <button className="btn-outline text-sm">Suivant →</button>
            </div>
          </div>
        </div>
      )}

      {/* Order Detail Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="border-b border-gray-200 p-6 flex items-center justify-between sticky top-0 bg-white">
              <div>
                <h3 className="text-2xl font-bold text-navy mb-1">Commande #{selectedOrder.id.slice(-4)}</h3>
                <select
                  value={selectedOrder.status}
                  onChange={(e) => handleStatusChange(selectedOrder.id, e.target.value)}
                  className={`px-3 py-1 rounded text-sm font-medium border-0 cursor-pointer ${getStatusColor(selectedOrder.status)} focus:outline-none`}
                >
                  {statusActions.map(action => (
                    <option key={action.value} value={action.value}>{action.label}</option>
                  ))}
                </select>
              </div>
              <button
                onClick={() => setSelectedOrder(null)}
                className="text-gray-400 hover:text-gray-600 text-2xl"
              >
                ✕
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6 space-y-6">
              {/* Received Info */}
              <div className="text-sm text-gray-600">
                Reçue {new Date(selectedOrder.created_at).toLocaleString('fr-FR', {
                  month: 'long',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </div>

              {/* Client Info */}
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <h4 className="font-semibold text-navy mb-3 flex items-center space-x-2">
                    <span>👤</span>
                    <span>Client</span>
                  </h4>
                  <p className="font-medium text-navy mb-1">{selectedOrder.first_name} {selectedOrder.last_name}</p>
                  <p className="text-sm text-gray-600">📞 {formatPhone(selectedOrder.phone)}</p>
                </div>

                <div>
                  <h4 className="font-semibold text-navy mb-3 flex items-center space-x-2">
                    <span>📍</span>
                    <span>Livraison</span>
                  </h4>
                  <p className="text-sm text-gray-700">{selectedOrder.delivery_address}</p>
                </div>
              </div>

              {/* Order Details */}
              <div>
                <h4 className="font-semibold text-navy mb-3">Détails de la commande</h4>
                <div className="space-y-2">
                  {selectedOrder.items.map((item, idx) => (
                    <div key={idx} className="flex justify-between items-start p-3 bg-gray-50 rounded">
                      <div className="text-sm flex-1">
                        <p className="font-medium text-navy">x{item.quantity} {item.dish_name}</p>
                        {item.options?.length > 0 && (
                          <p className="text-xs text-gray-600">Options: {item.options.join(', ')}</p>
                        )}
                      </div>
                      <p className="font-semibold text-terracotta">{formatPrice(item.unit_price_cents * item.quantity)}</p>
                    </div>
                  ))}
                </div>

                {/* Total */}
                <div className="mt-4 space-y-2 border-t border-gray-200 pt-4">
                  <div className="flex justify-between text-sm">
                    <span>Sous-total</span>
                    <span>{formatPrice(selectedOrder.total_cents)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Frais de livraison</span>
                    <span>Gratuit</span>
                  </div>
                  <div className="flex justify-between font-bold text-lg border-t border-gray-200 pt-2 mt-2">
                    <span>Total</span>
                    <span className="text-terracotta">{formatPrice(selectedOrder.total_cents)}</span>
                  </div>
                </div>
              </div>

              {/* Notes */}
              {selectedOrder.notes && (
                <div>
                  <h4 className="font-semibold text-navy mb-2">📝 Notes internes</h4>
                  <div className="bg-gray-50 p-3 rounded text-sm text-gray-700">
                    {selectedOrder.notes}
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="border-t border-gray-200 pt-6 flex items-center space-x-3">
                <button
                  onClick={() => setSelectedOrder(null)}
                  className="btn-outline flex-1"
                >
                  Fermer
                </button>
                {selectedOrder.whatsappLink && (
                  <a
                    href={selectedOrder.whatsappLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary flex-1 text-center"
                  >
                    💬 Envoyer WhatsApp
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Orders;
