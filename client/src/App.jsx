import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import Layout from './components/Layout';
import AdminLayout from './components/AdminLayout';
import ProtectedRoute from './components/ProtectedRoute';

// Pages publiques
import Home from './pages/Home';
import Menu from './pages/Menu';
import Contact from './pages/Contact';
import Test from './pages/Test';

// Pages authentification
import Login from './pages/Login';
import Register from './pages/Register';

// Pages client
import MenuOfTheDay from './pages/MenuOfTheDay';
import Checkout from './pages/Checkout';
import OrderConfirmation from './pages/OrderConfirmation';
import MyOrders from './pages/MyOrders';

// Pages admin
import AdminDashboard from './pages/admin/Dashboard';
import AdminDishes from './pages/admin/Dishes';
import AdminMenuPlanning from './pages/admin/MenuPlanning';
import AdminOrders from './pages/admin/Orders';
import AdminSettings from './pages/admin/Settings';

// 404
const NotFound = () => (
  <div className="container mx-auto px-4 py-16 text-center">
    <h1 className="text-6xl font-bold text-terracotta mb-4">404</h1>
    <p className="text-2xl text-navy mb-8">Page non trouvée</p>
    <a href="/" className="btn-primary inline-block">Retour à l'accueil</a>
  </div>
);

function App() {
  return (
    <Router>
      <AuthProvider>
        <CartProvider>
          <Routes>
            {/* Test page */}
            <Route path="/test" element={<Test />} />
            
            {/* Routes publiques avec Layout */}
            <Route path="/" element={<Layout><Home /></Layout>} />
            <Route path="/menu" element={<Layout><Menu /></Layout>} />
            <Route path="/contact" element={<Layout><Contact /></Layout>} />
            <Route path="/login" element={<Layout><Login /></Layout>} />
            <Route path="/register" element={<Layout><Register /></Layout>} />
            <Route path="/menu-du-jour" element={<Layout><MenuOfTheDay /></Layout>} />
            <Route path="/commander" element={<Layout><Checkout /></Layout>} />
            <Route path="/commande-confirmee" element={<Layout><OrderConfirmation /></Layout>} />
            <Route path="/mes-commandes" element={<Layout><MyOrders /></Layout>} />

            {/* Routes admin avec AdminLayout */}
            <Route path="/admin/*" element={
              <ProtectedRoute requireAdmin={true}>
                <AdminLayout>
                  <Routes>
                    <Route index element={<AdminDashboard />} />
                    <Route path="plats" element={<AdminDishes />} />
                    <Route path="menu-planning" element={<AdminMenuPlanning />} />
                    <Route path="commandes" element={<AdminOrders />} />
                    <Route path="parametres" element={<AdminSettings />} />
                  </Routes>
                </AdminLayout>
              </ProtectedRoute>
            } />
            
            {/* 404 */}
            <Route path="*" element={<Layout><NotFound /></Layout>} />
          </Routes>
        </CartProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
