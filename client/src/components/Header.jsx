import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { settingsAPI } from '../services/api';
import { isRestaurantOpen } from '../utils/restaurantStatus';

const Header = () => {
  const { user, isAdmin, logout } = useAuth();
  const { getItemCount } = useCart();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [restaurantStatus, setRestaurantStatus] = useState({ isOpen: true, reason: '' });
  const [settings, setSettings] = useState(null);

  const cartCount = getItemCount();

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const response = await settingsAPI.getAll();
        setSettings(response.data);
        const status = isRestaurantOpen(response.data);
        setRestaurantStatus(status);
      } catch (error) {
        console.error('Erreur lors du chargement des paramètres:', error);
      }
    };

    fetchSettings();

    const interval = setInterval(() => {
      if (settings) {
        const status = isRestaurantOpen(settings);
        setRestaurantStatus(status);
      }
    }, 60000);

    return () => clearInterval(interval);
  }, [settings]);

  const handleLogout = () => {
    logout();
    navigate('/');
    setMobileMenuOpen(false);
  };

  const isActive = (path) => location.pathname === path;

  return (
    <header className="fixed top-0 left-0 right-0 w-full z-50 bg-surface/90 backdrop-blur-md border-b border-outline-variant/30 shadow-sm transition-all duration-200">
      <div className="max-w-7xl mx-auto px-margin-mobile md:px-margin-desktop py-3.5 flex justify-between items-center">
        {/* Brand Logo */}
        <Link to="/" className="flex items-center gap-2.5 group">
          <span className="font-display font-bold text-2xl md:text-3xl text-primary tracking-tight transition-transform group-hover:scale-105 duration-200">
            Darna Délices
          </span>
        </Link>

        {/* Navigation Links Desktop */}
        <nav className="hidden md:flex items-center gap-8">
          <Link
            to="/menu"
            className={`font-label-md transition-colors ${
              isActive('/menu')
                ? 'text-primary font-bold border-b-2 border-primary pb-0.5'
                : 'text-on-surface-variant hover:text-primary'
            }`}
          >
            Nos Plats
          </Link>
          <Link
            to="/menu?category=Snacks"
            className="font-label-md text-on-surface-variant hover:text-primary transition-colors"
          >
            Snacks
          </Link>
          <Link
            to="/menu?category=Boissons"
            className="font-label-md text-on-surface-variant hover:text-primary transition-colors"
          >
            Boissons
          </Link>
          <Link
            to="/menu-du-jour"
            className={`font-label-md transition-colors ${
              isActive('/menu-du-jour')
                ? 'text-primary font-bold border-b-2 border-primary pb-0.5'
                : 'text-on-surface-variant hover:text-primary'
            }`}
          >
            Menu du Jour
          </Link>
          <Link
            to="/contact"
            className={`font-label-md transition-colors ${
              isActive('/contact')
                ? 'text-primary font-bold border-b-2 border-primary pb-0.5'
                : 'text-on-surface-variant hover:text-primary'
            }`}
          >
            Contact
          </Link>
        </nav>

        {/* Right Actions (Status, Auth & Cart) */}
        <div className="flex items-center gap-3 md:gap-4">
          {/* Restaurant Open Indicator */}
          <div className="hidden lg:flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-surface-container border border-outline-variant/40">
            <span className={`h-2 w-2 rounded-full ${restaurantStatus.isOpen ? 'bg-tertiary animate-pulse' : 'bg-error'}`}></span>
            <span className="text-on-surface-variant">{restaurantStatus.isOpen ? 'Ouvert' : 'Fermé'}</span>
          </div>

          {/* User Auth desktop */}
          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <div className="flex items-center gap-3">
                {isAdmin() ? (
                  <Link
                    to="/admin"
                    className="font-label-md text-primary font-semibold hover:underline"
                  >
                    Admin
                  </Link>
                ) : (
                  <Link
                    to="/mes-commandes"
                    className="font-label-md text-on-surface-variant hover:text-primary"
                  >
                    Mes Commandes
                  </Link>
                )}
                <button
                  onClick={handleLogout}
                  className="font-label-md text-error hover:opacity-80 transition-opacity"
                  title="Déconnexion"
                >
                  <span className="material-symbols-outlined text-[20px]">logout</span>
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className="font-label-md text-on-surface-variant hover:text-primary transition-colors"
              >
                Connexion
              </Link>
            )}
          </div>

          {/* Cart Icon Button */}
          <Link
            to="/commander"
            className="relative p-2 text-primary hover:bg-primary/10 rounded-full transition-all duration-150 active:scale-95 flex items-center justify-center"
            title="Panier"
          >
            <span className="material-symbols-outlined text-[26px]">shopping_cart</span>
            {cartCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 bg-primary-container text-on-primary text-[11px] font-bold rounded-full h-5 min-w-[20px] px-1 flex items-center justify-center shadow-sm">
                {cartCount}
              </span>
            )}
          </Link>

          {/* Mobile menu toggle button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 text-on-surface hover:text-primary focus:outline-none"
            aria-label="Menu"
          >
            <span className="material-symbols-outlined text-[28px]">
              {mobileMenuOpen ? 'close' : 'menu'}
            </span>
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-surface-container-lowest border-b border-outline-variant/30 px-margin-mobile py-4 space-y-3 shadow-lg animate-in slide-in-from-top duration-200">
          <div className="flex items-center justify-between pb-3 border-b border-outline-variant/20">
            <span className="font-label-md text-xs text-on-surface-variant">Statut</span>
            <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
              restaurantStatus.isOpen ? 'bg-tertiary-fixed text-on-tertiary-fixed' : 'bg-error-container text-on-error-container'
            }`}>
              {restaurantStatus.isOpen ? '🟢 Ouvert' : '🔴 Fermé'}
            </span>
          </div>

          <Link
            to="/"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 font-label-md text-on-surface hover:text-primary transition-colors"
          >
            Accueil
          </Link>
          <Link
            to="/menu"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 font-label-md text-on-surface hover:text-primary transition-colors"
          >
            Nos Plats
          </Link>
          <Link
            to="/menu?category=Snacks"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 font-label-md text-on-surface hover:text-primary transition-colors"
          >
            Snacks
          </Link>
          <Link
            to="/menu?category=Boissons"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 font-label-md text-on-surface hover:text-primary transition-colors"
          >
            Boissons
          </Link>
          <Link
            to="/menu-du-jour"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 font-label-md text-on-surface hover:text-primary transition-colors"
          >
            Menu du Jour
          </Link>
          <Link
            to="/contact"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 font-label-md text-on-surface hover:text-primary transition-colors"
          >
            Contact
          </Link>

          <div className="pt-3 border-t border-outline-variant/20 space-y-2">
            {user ? (
              <>
                <div className="text-xs text-on-surface-variant py-1">
                  Connecté en tant que <strong className="text-on-surface">{user.first_name || user.phone}</strong>
                </div>
                {isAdmin() ? (
                  <Link
                    to="/admin"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block py-2 font-label-md text-primary font-bold"
                  >
                    Tableau de bord Admin
                  </Link>
                ) : (
                  <Link
                    to="/mes-commandes"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block py-2 font-label-md text-on-surface hover:text-primary"
                  >
                    Mes Commandes
                  </Link>
                )}
                <button
                  onClick={handleLogout}
                  className="block w-full text-left py-2 font-label-md text-error font-medium"
                >
                  Déconnexion
                </button>
              </>
            ) : (
              <div className="flex gap-2 pt-2">
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex-1 text-center py-2.5 rounded-full border border-outline font-label-md text-on-surface hover:border-primary transition-colors"
                >
                  Connexion
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex-1 text-center py-2.5 rounded-full bg-primary-container text-on-primary font-label-md hover:opacity-90 transition-opacity"
                >
                  S'inscrire
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Header;
