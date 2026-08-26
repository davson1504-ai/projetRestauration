import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Login = () => {
  const [formData, setFormData] = useState({
    phone: '',
    password: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  const handleFillTestAccount = (phone, password) => {
    setFormData({ phone, password });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Prepare phone number with +212 prefix
    let cleanPhone = formData.phone.trim().replace(/\s+/g, '');
    if (!cleanPhone.startsWith('+212')) {
      if (cleanPhone.startsWith('0')) {
        cleanPhone = '+212' + cleanPhone.slice(1);
      } else if (cleanPhone.startsWith('212')) {
        cleanPhone = '+' + cleanPhone;
      } else {
        cleanPhone = '+212' + cleanPhone;
      }
    }

    setLoading(true);

    try {
      const result = await login({
        phone: cleanPhone,
        password: formData.password
      });

      if (result.success) {
        // Vérifier le rôle et rediriger en conséquence
        const savedUser = localStorage.getItem('user');
        const user = savedUser ? JSON.parse(savedUser) : null;
        
        if (user?.role === 'ADMIN' || user?.role === 'admin') {
          navigate('/admin');
        } else {
          navigate('/menu-du-jour');
        }
      } else {
        setError(result.error);
      }
    } catch (err) {
      setError('Une erreur est survenue lors de la connexion');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex selection:bg-primary-container selection:text-on-primary-container">
      {/* Left Column: Visual Brand Storytelling (Desktop) */}
      <div className="hidden lg:block lg:w-1/2 relative overflow-hidden min-h-screen">
        <div
          className="absolute inset-0 bg-cover bg-center transition-transform duration-1000 hover:scale-105"
          style={{
            backgroundImage: `url('https://lh3.googleusercontent.com/aida-public/AB6AXuDhR9oWII7O7qE_PKczoX1GfH_rsAP25mM8VYAkPC7CKatvfvUtNQR3_ZreIS9CIMQSE_vHQPP66ilmJ2OANCgq-CFkyA6sdqkulv16ugKD-wu2kzrvw5jqo89h0HddqHROi7xEpM36R0Zrb93I5hJaACsIf3QXONS016kXuK6aHMixc7B3VqGYSko27ASk1rEFTuqQ1XJC02yXKpB5j_8q5V-IS_q07rd2eheSvkqgFPKFItUI0iG7Qw')`
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-on-background/60 via-on-background/30 to-transparent" />
        <div className="absolute bottom-16 left-16 right-16 text-white z-10">
          <h2 className="font-display font-bold text-4xl lg:text-5xl mb-4 leading-tight drop-shadow-md">
            Saveurs d'Afrique,<br />
            chaleur du foyer.
          </h2>
          <p className="font-body-lg text-white/90 max-w-md drop-shadow-sm leading-relaxed">
            Connectez-vous pour retrouver vos commandes et savourer vos plats préférés cuisinés chaque jour.
          </p>
        </div>
      </div>

      {/* Right Column: Login Form */}
      <div className="w-full lg:w-1/2 flex flex-col justify-center px-margin-mobile md:px-margin-desktop py-12 bg-surface-container-lowest relative">
        <div className="absolute inset-0 pointer-events-none bogolan-pattern opacity-15" />
        <div className="max-w-md w-full mx-auto relative z-10">
          {/* Header */}
          <div className="mb-8 text-center lg:text-left">
            <Link
              to="/"
              className="inline-block font-display text-2xl md:text-3xl font-bold text-primary italic mb-3 tracking-tight hover:opacity-90 transition-opacity"
            >
              Chop &amp; Spice
            </Link>
            <h1 className="font-display font-bold text-2xl md:text-3xl text-on-surface mb-2">
              Ravi de vous revoir
            </h1>
            <p className="font-body-md text-on-surface-variant text-sm md:text-base">
              Accédez à votre compte pour commander rapidement.
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="bg-error-container text-on-error-container px-4 py-3 rounded-2xl text-sm font-medium border border-error/20 flex items-center gap-2">
                <span className="material-symbols-outlined text-[18px]">error</span>
                <span>{error}</span>
              </div>
            )}

            {/* Téléphone */}
            <div className="space-y-1.5">
              <label
                className="block font-label-md text-xs font-semibold text-on-surface-variant"
                htmlFor="phone"
              >
                Numéro de téléphone
              </label>
              <div className="flex">
                <div className="flex-none bg-surface-variant/70 border border-r-0 border-outline-variant/50 rounded-l-xl px-3.5 py-3 flex items-center justify-center font-label-md text-sm text-on-surface-variant font-semibold">
                  +212
                </div>
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="6 00 00 00 00"
                  required
                  className="flex-1 bg-surface border border-outline-variant/50 rounded-r-xl px-4 py-3 font-body-md text-sm text-on-surface placeholder:text-outline/50 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
                />
              </div>
            </div>

            {/* Mot de passe */}
            <div className="space-y-1.5">
              <label
                className="block font-label-md text-xs font-semibold text-on-surface-variant"
                htmlFor="password"
              >
                Mot de passe
              </label>
              <div className="relative">
                <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-outline text-[20px]">
                  lock
                </span>
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  required
                  className="w-full bg-surface border border-outline-variant/50 rounded-xl pl-11 pr-11 py-3 font-body-md text-sm text-on-surface placeholder:text-outline/50 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-outline hover:text-primary transition-colors p-1"
                >
                  <span className="material-symbols-outlined text-[20px]">
                    {showPassword ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-primary hover:opacity-90 text-on-primary font-label-md text-sm py-3.5 rounded-full shadow-[0_4px_16px_rgba(163,61,35,0.25)] active:scale-[0.98] transition-all duration-200 flex justify-center items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <span>Connexion en cours...</span>
                ) : (
                  <>
                    <span>Se connecter</span>
                    <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Quick Demo Test Accounts */}
          <div className="mt-6 p-4 rounded-2xl bg-surface-container border border-outline-variant/30 text-xs">
            <div className="flex items-center gap-1.5 font-semibold text-on-surface mb-2">
              <span className="material-symbols-outlined text-secondary text-[16px]">key</span>
              <span>Comptes de démonstration rapide :</span>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => handleFillTestAccount('+212600000002', 'Client@123')}
                className="px-3 py-1.5 rounded-lg bg-surface-container-lowest border border-outline-variant/50 hover:border-primary text-on-surface hover:text-primary transition-colors"
              >
                👤 Client Test (Client@123)
              </button>
              <button
                type="button"
                onClick={() => handleFillTestAccount('+212600000001', 'Admin@123')}
                className="px-3 py-1.5 rounded-lg bg-surface-container-lowest border border-outline-variant/50 hover:border-primary text-on-surface hover:text-primary transition-colors"
              >
                🛡️ Admin Test (Admin@123)
              </button>
            </div>
          </div>

          {/* Footer Link */}
          <div className="mt-8 text-center">
            <p className="font-body-md text-sm text-on-surface-variant">
              Pas encore de compte ?{' '}
              <Link
                to="/register"
                className="font-label-md font-bold text-primary hover:underline ml-1"
              >
                Créer un compte
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;

