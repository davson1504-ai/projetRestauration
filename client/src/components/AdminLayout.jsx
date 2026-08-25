import React from 'react';
import { Link, useLocation } from 'react-router-dom';

const AdminLayout = ({ children }) => {
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  const navItems = [
    { path: '/admin', label: 'Dashboard', icon: '📊' },
    { path: '/admin/plats', label: 'Plats', icon: '🍽️' },
    { path: '/admin/menu-planning', label: 'Planning Menu', icon: '📅' },
    { path: '/admin/commandes', label: 'Commandes', icon: '📦' },
    { path: '/admin/parametres', label: 'Paramètres', icon: '⚙️' },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        {/* En-tête */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-navy mb-2">Administration</h1>
          <p className="text-gray-600">Gestion de votre boutique Darna Délices</p>
        </div>

        {/* Navigation */}
        <div className="bg-white rounded-xl shadow-md mb-8 overflow-x-auto">
          <nav className="flex space-x-1 p-2">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center space-x-2 px-6 py-3 rounded-lg font-medium transition-colors whitespace-nowrap ${
                  isActive(item.path)
                    ? 'bg-terracotta text-white'
                    : 'text-navy hover:bg-gray-100'
                }`}
              >
                <span>{item.icon}</span>
                <span>{item.label}</span>
              </Link>
            ))}
          </nav>
        </div>

        {/* Contenu */}
        <div>{children}</div>
      </div>
    </div>
  );
};

export default AdminLayout;
