import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Register = () => {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    terms: true
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.terms) {
      setError('Veuillez accepter les conditions d\'utilisation');
      return;
    }

    if (!formData.fullName.trim()) {
      setError('Veuillez renseigner votre nom complet');
      return;
    }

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

    if (formData.password.length < 8) {
      setError('Le mot de passe doit contenir au moins 8 caractères');
      return;
    }

    if (!/[A-Z]/.test(formData.password)) {
      setError('Le mot de passe doit contenir au moins une majuscule');
      return;
    }

    if (!/[0-9]/.test(formData.password)) {
      setError('Le mot de passe doit contenir au moins un chiffre');
      return;
    }

    // Split full name into first and last name
    const nameParts = formData.fullName.trim().split(' ');
    const firstName = nameParts[0] || 'Client';
    const lastName = nameParts.slice(1).join(' ') || nameParts[0];

    setLoading(true);

    try {
      const result = await register({
        phone: cleanPhone,
        password: formData.password,
        firstName,
        lastName,
        email: formData.email,
        address: ''
      });

      if (result.success) {
        navigate('/menu-du-jour');
      } else {
        setError(result.error);
      }
    } catch (err) {
      setError('Une erreur est survenue lors de l\'inscription');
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
            L'art de la table,<br />
            réinventé.
          </h2>
          <p className="font-body-lg text-white/90 max-w-md drop-shadow-sm leading-relaxed">
            Une célébration des saveurs de l'Afrique de l'Ouest dans un cadre contemporain et élégant.
          </p>
        </div>
      </div>

      {/* Right Column: Registration Form */}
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
              Rejoignez la famille
            </h1>
            <p className="font-body-md text-on-surface-variant text-sm md:text-base">
              Découvrez le goût authentique de l'Afrique de l'Ouest.
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="bg-error-container text-on-error-container px-4 py-3 rounded-2xl text-sm font-medium border border-error/20 flex items-center gap-2">
                <span className="material-symbols-outlined text-[18px]">error</span>
                <span>{error}</span>
              </div>
            )}

            {/* Nom complet */}
            <div className="space-y-1.5">
              <label
                className="block font-label-md text-xs font-semibold text-on-surface-variant"
                htmlFor="fullName"
              >
                Nom complet
              </label>
              <div className="relative">
                <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-outline text-[20px]">
                  person
                </span>
                <input
                  id="fullName"
                  name="fullName"
                  type="text"
                  value={formData.fullName}
                  onChange={handleChange}
                  placeholder="Ex: Amadou Diallo"
                  required
                  className="w-full bg-surface border border-outline-variant/50 rounded-xl pl-11 pr-4 py-3 font-body-md text-sm text-on-surface placeholder:text-outline/50 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
                />
              </div>
            </div>

            {/* Email */}
            <div className="space-y-1.5">
              <label
                className="block font-label-md text-xs font-semibold text-on-surface-variant"
                htmlFor="email"
              >
                Email
              </label>
              <div className="relative">
                <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-outline text-[20px]">
                  mail
                </span>
                <input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="vous@exemple.com"
                  className="w-full bg-surface border border-outline-variant/50 rounded-xl pl-11 pr-4 py-3 font-body-md text-sm text-on-surface placeholder:text-outline/50 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
                />
              </div>
            </div>

            {/* Téléphone */}
            <div className="space-y-1.5">
              <label
                className="block font-label-md text-xs font-semibold text-on-surface-variant"
                htmlFor="phone"
              >
                Téléphone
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
              <p className="text-[11px] text-on-surface-variant/70">
                Min. 8 caractères avec au moins une majuscule et un chiffre.
              </p>
            </div>

            {/* Conditions checkbox */}
            <div className="flex items-start gap-2.5 pt-1">
              <input
                id="terms"
                name="terms"
                type="checkbox"
                checked={formData.terms}
                onChange={handleChange}
                className="h-4 w-4 mt-0.5 rounded text-primary focus:ring-primary border-outline-variant cursor-pointer"
              />
              <label
                htmlFor="terms"
                className="font-body-md text-xs text-on-surface-variant cursor-pointer select-none leading-normal"
              >
                J'accepte les{' '}
                <a href="#" className="text-primary hover:underline font-semibold">
                  conditions d'utilisation
                </a>{' '}
                et la politique de confidentialité.
              </label>
            </div>

            {/* Submit Button */}
            <div className="pt-3">
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-primary hover:opacity-90 text-on-primary font-label-md text-sm py-3.5 rounded-full shadow-[0_4px_16px_rgba(163,61,35,0.25)] active:scale-[0.98] transition-all duration-200 flex justify-center items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <span>Création en cours...</span>
                ) : (
                  <>
                    <span>Créer mon compte</span>
                    <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Footer Link */}
          <div className="mt-8 text-center">
            <p className="font-body-md text-sm text-on-surface-variant">
              Déjà inscrit ?{' '}
              <Link
                to="/login"
                className="font-label-md font-bold text-primary hover:underline ml-1"
              >
                Se connecter
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;

