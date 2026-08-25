import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { adminOrdersAPI, dishesAPI, menuAPI, settingsAPI } from '../../services/api';
import { formatPrice, translateOrderStatus } from '../../utils/format';

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalOrders: 0,
    pendingOrders: 0,
    totalDishes: 0,
    todayMenu: 0
  });
  const [recentOrders, setRecentOrders] = useState([]);
  const [settings, setSettings] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [ordersRes, dishesRes, menuRes, settingsRes] = await Promise.all([
          adminOrdersAPI.getAll(),
          dishesAPI.getAll(),
          menuAPI.getToday(),
          settingsAPI.getAll()
        ]);

        const orders = ordersRes.data;
        setStats({
          totalOrders: orders.length,
          pendingOrders: orders.filter(o => o.status === 'pending').length,
          totalDishes: dishesRes.data.length,
          todayMenu: menuRes.data.dishes.length
        });

        setRecentOrders(orders.slice(0, 5));
        setSettings(settingsRes.data);
      } catch (error) {
        console.error('Erreur lors du chargement:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="text-center py-16">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-terracotta border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Cartes statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl shadow-md p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">Commandes totales</p>
              <p className="text-3xl font-bold text-navy mt-1">{stats.totalOrders}</p>
            </div>
            <div className="bg-terracotta/10 p-4 rounded-lg">
              <span className="text-3xl">📦</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">En attente</p>
              <p className="text-3xl font-bold text-spice mt-1">{stats.pendingOrders}</p>
            </div>
            <div className="bg-spice/10 p-4 rounded-lg">
              <span className="text-3xl">⏳</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">Plats au menu</p>
              <p className="text-3xl font-bold text-olive mt-1">{stats.totalDishes}</p>
            </div>
            <div className="bg-olive/10 p-4 rounded-lg">
              <span className="text-3xl">🍽️</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">Menu du jour</p>
              <p className="text-3xl font-bold text-navy mt-1">{stats.todayMenu}</p>
            </div>
            <div className="bg-navy/10 p-4 rounded-lg">
              <span className="text-3xl">📅</span>
            </div>
          </div>
        </div>
      </div>

      {/* Infos boutique */}
      <div className="bg-gradient-to-r from-terracotta to-spice rounded-xl shadow-lg p-6 text-white">
        <h2 className="text-2xl font-bold mb-4">🏡 {settings.shop_name || 'Darna Délices'}</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <p className="text-cream text-sm">📱 Téléphone</p>
            <p className="font-semibold">{settings.shop_phone || '+212600000001'}</p>
          </div>
          <div>
            <p className="text-cream text-sm">📍 Adresse</p>
            <p className="font-semibold">{settings.shop_address || 'Casablanca, Maroc'}</p>
          </div>
          <div>
            <p className="text-cream text-sm">🕒 Horaires</p>
            <p className="font-semibold">
              {settings.opening_time || '09:00'} - {settings.closing_time || '21:00'}
            </p>
          </div>
        </div>
      </div>

      {/* Commandes récentes */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-navy">Commandes récentes</h2>
          <Link to="/admin/commandes" className="text-terracotta hover:text-terracotta/80 font-semibold">
            Voir tout →
          </Link>
        </div>

        {recentOrders.length === 0 ? (
          <p className="text-gray-600 text-center py-8">Aucune commande pour le moment</p>
        ) : (
          <div className="space-y-4">
            {recentOrders.map((order) => (
              <div key={order.id} className="flex items-center justify-between p-4 border rounded-lg hover:border-terracotta transition-colors">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-1">
                    <span className="font-bold text-navy">#{order.id}</span>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      order.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                      order.status === 'confirmed' ? 'bg-blue-100 text-blue-800' :
                      order.status === 'preparing' ? 'bg-purple-100 text-purple-800' :
                      order.status === 'ready' ? 'bg-green-100 text-green-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {translateOrderStatus(order.status)}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600">
                    {order.first_name} {order.last_name} • {order.items.length} article(s)
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-terracotta">{formatPrice(order.total_cents)}</p>
                  <Link 
                    to={`/admin/commandes`}
                    className="text-xs text-navy hover:text-terracotta"
                  >
                    Détails →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Actions rapides */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Link to="/admin/plats" className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition-shadow">
          <div className="text-center">
            <div className="text-5xl mb-3">➕</div>
            <h3 className="font-bold text-navy mb-2">Ajouter un plat</h3>
            <p className="text-sm text-gray-600">Créer un nouveau plat au menu</p>
          </div>
        </Link>

        <Link to="/admin/menu-planning" className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition-shadow">
          <div className="text-center">
            <div className="text-5xl mb-3">📅</div>
            <h3 className="font-bold text-navy mb-2">Planifier le menu</h3>
            <p className="text-sm text-gray-600">Organiser le menu du jour</p>
          </div>
        </Link>

        <Link to="/admin/parametres" className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition-shadow">
          <div className="text-center">
            <div className="text-5xl mb-3">⚙️</div>
            <h3 className="font-bold text-navy mb-2">Paramètres</h3>
            <p className="text-sm text-gray-600">Configurer la boutique</p>
          </div>
        </Link>
      </div>
    </div>
  );
};

export default Dashboard;
