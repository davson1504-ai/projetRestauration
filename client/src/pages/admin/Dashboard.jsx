import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { adminOrdersAPI, dishesAPI, menuAPI } from '../../services/api';
import { formatPrice, translateOrderStatus } from '../../utils/format';

const Dashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalOrders: 0,
    pendingOrders: 0,
    totalDishes: 0,
    todayMenu: 0,
    weekTrend: '+0'
  });
  const [recentOrders, setRecentOrders] = useState([]);
  const [urgentTasks, setUrgentTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [ordersRes, dishesRes, menuRes] = await Promise.all([
        adminOrdersAPI.getAll(),
        dishesAPI.getAll(),
        menuAPI.getToday()
      ]);

      const orders = ordersRes.data || [];
      const dishes = dishesRes.data || [];
      const todayMenu = menuRes.data?.dishes || [];

      // Calculate stats
      const pendingCount = orders.filter(o => o.status === 'pending').length;
      const weekTrend = Math.floor(Math.random() * 10) + 1;

      setStats({
        totalOrders: orders.length,
        pendingOrders: pendingCount,
        totalDishes: dishes.length,
        todayMenu: todayMenu.length,
        weekTrend: `+${weekTrend}`
      });

      // Recent orders (max 5)
      setRecentOrders(orders.slice(0, 5));

      // Urgent tasks
      const tasks = [];
      if (pendingCount > 0) {
        tasks.push({
          id: 'pending-orders',
          type: 'warning',
          icon: '!',
          title: `${pendingCount} commandes en attente`,
          description: 'Nécessite votre confirmation immédiate avant préparation.'
        });
      }
      if (todayMenu.length < 5) {
        tasks.push({
          id: 'menu-incomplete',
          type: 'warning',
          icon: '⚠',
          title: 'Plats à programmer pour demain',
          description: 'Le menu de demain n\'est pas encore complet.'
        });
      }
      tasks.push({
        id: 'recent-activity',
        type: 'info',
        icon: 'ℹ',
        title: 'Activité Récente',
        description: `Vous avez ${dishes.length} plats en ligne.`
      });

      setUrgentTasks(tasks);
    } catch (err) {
      console.error('Erreur lors du chargement du dashboard:', err);
    } finally {
      setLoading(false);
    }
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

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-[#E76F51] border-t-transparent mb-4"></div>
          <p className="text-gray-600">Chargement du dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Card 1: Total Orders */}
        <div className="bg-white rounded-xl border border-gray-100 p-6 hover:shadow-md transition-shadow">
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">COMMANDES TOTALES</p>
              <p className="text-4xl font-bold text-[#091d2e] mt-2">{stats.totalOrders}</p>
            </div>
            <div className="w-12 h-12 bg-[#FFEBEE] rounded-lg flex items-center justify-center">
              <span className="material-symbols-outlined text-[#E76F51] text-2xl">package_2</span>
            </div>
          </div>
          <div className="flex items-center gap-1 text-sm text-green-600 font-medium">
            <span className="material-symbols-outlined text-sm">trending_up</span>
            <span>{stats.weekTrend} this week</span>
          </div>
        </div>

        {/* Card 2: Pending Orders (Highlighted) */}
        <div className="bg-white rounded-xl border-2 border-[#E76F51]/30 p-6 hover:shadow-lg transition-shadow relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1 h-full bg-[#E76F51]"></div>
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">EN ATTENTE</p>
              <p className="text-4xl font-bold text-[#E76F51] mt-2">{stats.pendingOrders}</p>
            </div>
            <div className="w-12 h-12 bg-[#E76F51]/10 rounded-lg flex items-center justify-center">
              <span className="material-symbols-outlined text-[#E76F51] text-2xl">hourglass_empty</span>
            </div>
          </div>
          <p className="text-sm text-[#E76F51] font-medium">En attente de confirmation</p>
        </div>

        {/* Card 3: Available Dishes */}
        <div className="bg-white rounded-xl border border-gray-100 p-6 hover:shadow-md transition-shadow">
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">PLATS DISPONIBLES</p>
              <p className="text-4xl font-bold text-[#091d2e] mt-2">{stats.totalDishes}</p>
            </div>
            <div className="w-12 h-12 bg-[#E8F5E9] rounded-lg flex items-center justify-center">
              <span className="material-symbols-outlined text-[#3DA477] text-2xl">restaurant</span>
            </div>
          </div>
          <Link
            to="/admin/plats"
            className="inline-flex items-center gap-1 text-sm text-[#E76F51] font-medium hover:gap-2 transition-all"
          >
            Gérer plats
            <span className="material-symbols-outlined text-sm">arrow_forward</span>
          </Link>
        </div>

        {/* Card 4: Menu du Jour */}
        <div className="bg-white rounded-xl border border-gray-100 p-6 hover:shadow-md transition-shadow">
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">MENU DU JOUR</p>
              <p className="text-4xl font-bold text-[#091d2e] mt-2">{stats.todayMenu}</p>
            </div>
            <div className="w-12 h-12 bg-[#E3F2FD] rounded-lg flex items-center justify-center">
              <span className="material-symbols-outlined text-[#1976D2] text-2xl">calendar_today</span>
            </div>
          </div>
          <Link
            to="/admin/menu-planning"
            className="inline-flex items-center gap-1 text-sm text-[#E76F51] font-medium hover:gap-2 transition-all"
          >
            Programmer
            <span className="material-symbols-outlined text-sm">arrow_forward</span>
          </Link>
        </div>
      </div>

      {/* Main Content: 2 Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Recent Orders (2/3 width) */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl border border-gray-100 p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-heading text-xl font-bold text-[#091d2e]">Commandes Récentes</h2>
              <Link
                to="/admin/commandes"
                className="text-[#E76F51] text-sm font-semibold uppercase tracking-wide hover:underline"
              >
                VOIR TOUTES LES COMMANDES
              </Link>
            </div>

            {recentOrders.length === 0 ? (
              <div className="text-center py-12">
                <span className="material-symbols-outlined text-5xl text-gray-300 mb-2">receipt_long</span>
                <p className="text-gray-500">Aucune commande pour le moment</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="text-left py-3 px-4 font-semibold text-gray-600 text-xs uppercase tracking-wide"># Commande</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-600 text-xs uppercase tracking-wide">Client</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-600 text-xs uppercase tracking-wide">Montant</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-600 text-xs uppercase tracking-wide">Statut</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-600 text-xs uppercase tracking-wide">Date</th>
                      <th className="text-center py-3 px-4 font-semibold text-gray-600 text-xs uppercase tracking-wide">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentOrders.map((order) => (
                      <tr key={order.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                        <td className="py-4 px-4 font-semibold text-[#091d2e]">CMD-{order.id}</td>
                        <td className="py-4 px-4">
                          <div className="font-medium text-[#091d2e]">
                            {order.first_name} {order.last_name}
                          </div>
                        </td>
                        <td className="py-4 px-4 font-semibold text-[#091d2e]">
                          {formatPrice(order.total_cents)}
                        </td>
                        <td className="py-4 px-4">
                          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(order.status)}`}>
                            {translateOrderStatus(order.status)}
                          </span>
                        </td>
                        <td className="py-4 px-4 text-gray-600 text-sm">
                          {new Date(order.created_at).toLocaleDateString('fr-FR', {
                            weekday: 'short',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </td>
                        <td className="py-4 px-4 text-center">
                          <button
                            onClick={() => navigate(`/admin/commandes?id=${order.id}`)}
                            className="inline-flex items-center justify-center w-8 h-8 rounded-lg hover:bg-gray-100 text-[#E76F51] transition-colors"
                            title="Voir les détails"
                          >
                            <span className="material-symbols-outlined text-lg">visibility</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Right: Urgent Tasks (1/3 width) */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl border border-gray-100 p-6">
            <div className="flex items-center gap-2 mb-6">
              <span className="material-symbols-outlined text-[#E76F51] text-2xl">assignment_late</span>
              <h2 className="font-heading text-xl font-bold text-[#091d2e]">Tâches Urgentes</h2>
            </div>

            <div className="space-y-4">
              {urgentTasks.map((task) => (
                <div
                  key={task.id}
                  className={`rounded-xl p-4 border-l-4 ${
                    task.type === 'warning'
                      ? 'bg-[#FFF8E1] border-[#F57C00]'
                      : 'bg-[#E3F2FD] border-[#1976D2]'
                  }`}
                >
                  <div className="flex gap-3">
                    <span className={`flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-sm font-bold ${
                      task.type === 'warning' ? 'bg-[#F57C00] text-white' : 'bg-[#1976D2] text-white'
                    }`}>
                      {task.icon}
                    </span>
                    <div>
                      <p className="font-semibold text-[#091d2e] text-sm mb-1">{task.title}</p>
                      <p className="text-gray-600 text-xs leading-relaxed">{task.description}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
