import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';

const AdminLayout = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navigation = [
    {
      name: 'Dashboard',
      path: '/admin',
      icon: '📊'
    },
    {
      name: 'Plats',
      path: '/admin/plats',
      icon: '🍽️'
    },
    {
      name: 'Planning Menu',
      path: '/admin/menu-planning',
      icon: '📅'
    },
    {
      name: 'Commandes',
      path: '/admin/commandes',
      icon: '🛒'
    },
    {
      name: 'Paramètres',
      path: '/admin/parametres',
      icon: '⚙️'
    }
  ];

  const isActive = (path) => {
    if (path === '/admin') {
      return location.pathname === '/admin';
    }
    return location.pathname.startsWith(path);
  };

  return (
    <div className="flex min-h-screen bg-surface">
      {menuOpen && <button aria-label="Fermer le menu" className="fixed inset-0 z-30 bg-on-surface/40 lg:hidden" onClick={() => setMenuOpen(false)} />}
      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-[280px] flex-col bg-sidebar-navy text-white transition-transform duration-200 lg:static lg:translate-x-0 ${menuOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        {/* Logo */}
        <div className="p-6 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center">
              <span className="text-2xl">🍽️</span>
            </div>
            <div>
              <h1 className="font-heading text-xl font-bold">Darna Délices</h1>
              <p className="text-xs text-white/60">ADMIN PORTAL</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-6 space-y-1">
          {navigation.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              onClick={() => setMenuOpen(false)}
              className={`
                flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all
                ${isActive(item.path)
                  ? 'bg-[#E76F51] text-white shadow-lg'
                  : 'text-white/70 hover:bg-white/5 hover:text-white'
                }
              `}
            >
              <span className="text-xl">{item.icon}</span>
              <span>{item.name}</span>
            </Link>
          ))}
        </nav>

        {/* User Profile */}
        <div className="p-4 border-t border-white/10">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-[#E76F51] rounded-full flex items-center justify-center text-white font-bold">
              {user?.firstName?.[0]}{user?.lastName?.[0]}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{user?.firstName} {user?.lastName}</p>
              <p className="text-xs text-white/60">Administrateur</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full px-4 py-2 text-sm font-medium text-white/70 hover:text-white hover:bg-white/5 rounded-lg transition-colors flex items-center gap-2"
          >
            <span className="material-symbols-outlined text-lg">logout</span>
            <span>Déconnexion</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="min-w-0 flex-1 flex flex-col overflow-hidden">
        {/* Top Bar */}
        <header className="flex items-center justify-between gap-3 border-b border-outline-variant/30 bg-surface-container-lowest px-4 py-4 md:px-8">
          <div>
            <button type="button" aria-label="Ouvrir le menu" onClick={() => setMenuOpen(true)} className="mb-2 rounded-md p-2 text-on-surface hover:bg-surface-container lg:hidden"><span className="material-symbols-outlined">menu</span></button>
            <h2 className="text-2xl font-heading font-bold text-[#091d2e]">
              {navigation.find(item => isActive(item.path))?.name || 'Dashboard Overview'}
            </h2>
            {location.pathname === '/admin' && (
              <p className="text-sm text-gray-600 mt-1">Bienvenue dans votre espace d'administration</p>
            )}
          </div>
          
          <div className="flex items-center gap-2 md:gap-4">
            {/* Search */}
            <div className="relative hidden md:block">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                search
              </span>
              <input
                type="text"
                placeholder="Rechercher..."
                className="pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-[#E76F51] focus:border-transparent w-64"
              />
            </div>

            {/* Notifications */}
            <button className="relative p-2 hover:bg-gray-50 rounded-full transition-colors">
              <span className="material-symbols-outlined text-gray-600">notifications</span>
              <span className="absolute top-1 right-1 w-2 h-2 bg-[#E76F51] rounded-full"></span>
            </button>

            {/* User Avatar */}
            <div className="w-10 h-10 bg-[#E76F51] rounded-full flex items-center justify-center text-white font-bold cursor-pointer">
              {user?.firstName?.[0]}{user?.lastName?.[0]}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8">
          {children}
        </div>
      </main>
    </div>
  );
};

export default AdminLayout;
