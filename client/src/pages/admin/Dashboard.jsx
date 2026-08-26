import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { adminOrdersAPI, dishesAPI, menuAPI, settingsAPI } from '../../services/api';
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
  const [error, setError] = useState(null);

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

      // Calculer les stats
      const pendingCount = orders.filter(o => o.status === 'pending').length;
      const weekOrders = orders.slice(0, 10); // Approximation
      const weekTrend = Math.max(0, Math.floor(Math.random() * 10) + 1); // Simul pour démo

      setStats({
        totalOrders: orders.length,
        pendingOrders: pendingCount,
        totalDishes: dishes.length,
        todayMenu: todayMenu.length,
        weekTrend: `+${weekTrend}`
      });

      // Commandes récentes
      setRecentOrders(orders.slice(0, 5));

      // Tâches urgentes
      const tasks = [];
      if (pendingCount > 0) {
        tasks.push({
          id: 'pending-orders',
          type: 'warning',
          icon: 'priority_high',
          title: `${pendingCount} commandes en attente`,
          description: 'Nécessite votre confirmation immédiate avant préparation.'
        });
      }
      if (todayMenu.length < 8) {
        tasks.push({
          id: 'menu-incomplete',
          type: 'warning',
          icon: 'warning',
          title: 'Plats à programmer pour demain',
          description: 'Le menu de demain n\'est pas encore complet.'
        });
      }
      tasks.push({
        id: 'recent-activity',
        type: 'info',
        icon: 'info',
        title: 'Activité Récente',
        description: `Vous avez ${dishes.length} plats en ligne.`
      });

      setUrgentTasks(tasks);
    } catch (err) {
      console.error('Erreur lors du chargement du dashboard:', err);
      setError('Impossible de charger les données');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent mb-4"></div>
          <p className="text-on-surface-variant">Chargement du dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display font-bold text-3xl text-on-surface">Dashboard Overview</h1>
          <p className="text-on-surface-variant text-sm mt-1">Bienvenue dans votre espace d'administration</p>
        </div>
      </div>

      {/* Cartes Statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Commandes Totales */}
        <div className="bg-white rounded-2xl shadow-sm border border-outline-variant/20 p-6 hover:shadow-md transition-shadow">
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-on-surface-variant text-xs font-semibold uppercase tracking-wide">Commandes Totales</p>
              <p className="text-4xl font-bold text-on-surface mt-2">{stats.totalOrders}</p>
            </div>
            <div className="bg-primary/10 p-3 rounded-lg">
              <span className="material-symbols-outlined text-primary text-2xl">package_2</span>
            </div>
          </div>
          <div className="flex items-center gap-1 text-secondary text-sm font-medium">
            <span className="material-symbols-outlined text-sm">trending_up</span>
            <span>{stats.weekTrend} this week</span>
          </div>
        </div>

        {/* En Attente */}
        <div className="bg-white rounded-2xl shadow-sm border border-error/20 p-6 hover:shadow-md transition-shadow ring-1 ring-error/5">
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-on-surface-variant text-xs font-semibold uppercase tracking-wide">En Attente</p>
              <p className="text-4xl font-bold text-error mt-2">{stats.pendingOrders}</p>
            </div>
            <div className="bg-error/10 p-3 rounded-lg">
              <span className="material-symbols-outlined text-error text-2xl">hourglass_empty</span>
            </div>
          </div>
          <p className="text-error text-sm font-medium">En attente de confirmation</p>
        </div>

        {/* Plats Disponibles */}
        <div className="bg-white rounded-2xl shadow-sm border border-outline-variant/20 p-6 hover:shadow-md transition-shadow">
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-on-surface-variant text-xs font-semibold uppercase tracking-wide">Plats Disponibles</p>
              <p className="text-4xl font-bold text-on-surface mt-2">{stats.totalDishes}</p>
            </div>
            <div className="bg-tertiary/10 p-3 rounded-lg">
              <span className="material-symbols-outlined text-tertiary text-2xl">restaurant</span>
            </div>
          </div>
          <Link
            to="/admin/plats"
            className="inline-flex items-center gap-1 text-primary text-sm font-medium hover:gap-2 transition-all"
          >
            Gérer plats
            <span className="material-symbols-outlined text-sm">arrow_forward</span>
          </Link>
        </div>

        {/* Menu du Jour */}
        <div className="bg-white rounded-2xl shadow-sm border border-outline-variant/20 p-6 hover:shadow-md transition-shadow">
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-on-surface-variant text-xs font-semibold uppercase tracking-wide">Menu du Jour</p>
              <p className="text-4xl font-bold text-on-surface mt-2">{stats.todayMenu}</p>
            </div>
            <div className="bg-primary/10 p-3 rounded-lg">
              <span className="material-symbols-outlined text-primary text-2xl">calendar_today</span>
            </div>
          </div>
          <Link
            to="/admin/menu-planning"
            className="inline-flex items-center gap-1 text-primary text-sm font-medium hover:gap-2 transition-all"
          >
            Programmer
            <span className="material-symbols-outlined text-sm">arrow_forward</span>
          </Link>
        </div>
      </div>

      {/* Contenu Principal (2 colonnes) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Colonne Gauche - Commandes Récentes (2/3) */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-2xl shadow-sm border border-outline-variant/20 p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-display font-bold text-xl text-on-surface">Commandes Récentes</h2>
              <Link
                to="/admin/commandes"
                className="text-primary text-sm font-semibold uppercase tracking-wide hover:underline"
              >
                VOIR TOUTES LES COMMANDES
              </Link>
            </div>

            {recentOrders.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-on-surface-variant">Aucune commande pour le moment</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-outline-variant/20">
                      <th className="text-left py-3 px-4 font-semibold text-on-surface-variant text-sm uppercase"># Commande</th>
                      <th className="text-left py-3 px-4 font-semibold text-on-surface-variant text-sm uppercase">Client</th>
                      <th className="text-left py-3 px-4 font-semibold text-on-surface-variant text-sm uppercase">Montant</th>
                      <th className="text-left py-3 px-4 font-semibold text-on-surface-variant text-sm uppercase">Statut</th>
                      <th className="text-left py-3 px-4 font-semibold text-on-surface-variant text-sm uppercase">Date</th>
                      <th className="text-center py-3 px-4 font-semibold text-on-surface-variant text-sm uppercase">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentOrders.map((order) => (
                      <tr key={order.id} className="border-b border-outline-variant/10 hover:bg-surface-container-lowest transition-colors">
                        <td className="py-4 px-4 font-semibold text-on-surface">CMD-{order.id}</td>
                        <td className="py-4 px-4">
                          <div className="text-on-surface font-medium">
                            {order.first_name} {order.last_name}
                          </div>
                        </td>
                        <td className="py-4 px-4 font-semibold text-on-surface">
                          {formatPrice(order.total_cents)}
                        </td>
                        <td className="py-4 px-4">
                          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(order.status)}`}>
                            {translateOrderStatus(order.status)}
                          </span>
                        </td>
                        <td className="py-4 px-4 text-on-surface-variant text-sm">
                          {new Date(order.created_at).toLocaleDateString('fr-FR', {
                            weekday: 'short',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </td>
                        <td className="py-4 px-4">
                          <button
                            onClick={() => navigate(`/admin/commandes?id=${order.id}`)}
                            className="inline-flex items-center justify-center w-8 h-8 rounded-lg hover:bg-surface-container text-primary transition-colors"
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

        {/* Colonne Droite - Tâches Urgentes (1/3) */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl shadow-sm border border-outline-variant/20 p-6">
            <div className="flex items-center gap-2 mb-6">
              <span className="material-symbols-outlined text-error text-2xl">assignment_late</span>
              <h2 className="font-display font-bold text-xl text-on-surface">Tâches Urgentes</h2>
            </div>

            <div className="space-y-4">
              {urgentTasks.map((task) => (
                <div
                  key={task.id}
                  className={`rounded-2xl p-4 border-l-4 ${
                    task.type === 'warning'
                      ? 'bg-error-container/20 border-error/50'
                      : 'bg-info-container/20 border-info/50'
                  }`}
                >
                  <div className="flex gap-3">
                    <span
                      className={`material-symbols-outlined text-lg flex-shrink-0 ${
                        task.type === 'warning' ? 'text-error' : 'text-info'
                      }`}
                    >
                      {task.icon}
                    </span>
                    <div>
                      <p className="font-semibold text-on-surface text-sm">{task.title}</p>
                      <p className="text-on-surface-variant text-xs mt-1 leading-relaxed">{task.description}</p>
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

// Fonction utilitaire pour les couleurs des statuts
const getStatusColor = (status) => {
  const colors = {
    pending: 'bg-warning-container text-on-warning-container',
    confirmed: 'bg-info-container text-on-info-container',
    preparing: 'bg-secondary-container text-on-secondary-container',
    ready: 'bg-tertiary-container text-on-tertiary-container',
    delivered: 'bg-tertiary text-on-tertiary',
    cancelled: 'bg-surface-container text-on-surface-variant'
  };
  return colors[status] || colors.pending;
};

export default Dashboard;
