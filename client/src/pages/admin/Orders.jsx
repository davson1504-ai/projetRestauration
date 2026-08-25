import React, { useEffect, useState } from 'react';
import { adminOrdersAPI } from '../../services/api';
import { formatPrice, formatDateTime, translateOrderStatus, getStatusColor, formatPhone } from '../../utils/format';

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);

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
    { value: 'pending', label: '⏳ En attente' },
    { value: 'confirmed', label: '✅ Confirmée' },
    { value: 'preparing', label: '👨‍🍳 En préparation' },
    { value: 'ready', label: '🎉 Prête' },
    { value: 'delivered', label: '✨ Livrée' },
    { value: 'cancelled', label: '❌ Annulée' }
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
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-navy">Gestion des Commandes</h2>
        <div className="flex items-center space-x-3">
          <label className="font-semibold text-navy">Filtrer :</label>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="input-field w-auto"
          >
            {statusOptions.map(opt => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </div>
      </div>

      {filteredOrders.length === 0 ? (
        <div className="bg-white rounded-xl shadow-md p-12 text-center">
          <p className="text-gray-600">Aucune commande trouvée</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order) => (
            <div key={order.id} className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-shadow">
              <div className="p-6">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-4">
                  <div>
                    <div className="flex items-center space-x-3 mb-2">
                      <h3 className="text-xl font-bold text-navy">Commande #{order.id}</h3>
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(order.status)}`}>
                        {translateOrderStatus(order.status)}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600">
                      {formatDateTime(order.created_at)}
                    </p>
                  </div>
                  <div className="mt-4 md:mt-0 text-right">
                    <p className="text-2xl font-bold text-terracotta">{formatPrice(order.total_cents)}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <h4 className="font-semibold text-navy mb-2">👤 Client</h4>
                    <p className="text-gray-700">{order.first_name} {order.last_name}</p>
                    <p className="text-sm text-gray-600">{formatPhone(order.phone)}</p>
                  </div>
                  <div>
                    <h4 className="font-semibold text-navy mb-2">📍 Livraison</h4>
                    <p className="text-gray-700 text-sm">{order.delivery_address}</p>
                  </div>
                </div>

                {order.notes && (
                  <div className="mb-4">
                    <h4 className="font-semibold text-navy mb-2">📝 Notes</h4>
                    <p className="text-gray-700 text-sm">{order.notes}</p>
                  </div>
                )}

                <div className="mb-4">
                  <h4 className="font-semibold text-navy mb-2">🍽️ Articles ({order.items.length})</h4>
                  <div className="space-y-2">
                    {order.items.map((item, idx) => (
                      <div key={idx} className="flex justify-between text-sm bg-gray-50 p-2 rounded">
                        <span>
                          {item.dish_name} x{item.quantity}
                          {item.options?.length > 0 && (
                            <span className="text-gray-500 text-xs ml-2">
                              (+{item.options.join(', ')})
                            </span>
                          )}
                        </span>
                        <span className="font-semibold">{formatPrice(item.unit_price_cents * item.quantity)}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {statusActions.map((action) => (
                    <button
                      key={action.value}
                      onClick={() => handleStatusChange(order.id, action.value)}
                      disabled={order.status === action.value}
                      className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                        order.status === action.value
                          ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                          : 'bg-navy text-white hover:bg-navy/90'
                      }`}
                    >
                      {action.label}
                    </button>
                  ))}
                  {order.whatsappLink && (
                    <a
                      href={order.whatsappLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2 rounded-lg text-sm font-medium bg-green-500 text-white hover:bg-green-600 transition-colors"
                    >
                      📱 Contacter
                    </a>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Stats */}
      <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4">
        {statusOptions.filter(s => s.value !== 'all').map((status) => {
          const count = orders.filter(o => o.status === status.value).length;
          return (
            <div key={status.value} className="bg-white rounded-lg shadow p-4 text-center">
              <p className="text-gray-600 text-sm mb-1">{status.label}</p>
              <p className="text-2xl font-bold text-navy">{count}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Orders;
