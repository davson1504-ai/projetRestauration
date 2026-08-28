import React from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';

const OrderConfirmation = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { orderId, totalAmount, whatsappLink } = location.state || {};

  if (!orderId || !totalAmount) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-on-surface mb-3">Aucune commande à confirmer</h1>
        <p className="text-on-surface-variant mb-6">Passez une commande depuis votre panier ou consultez votre historique.</p>
        <Link to="/menu" className="btn-primary">Voir la carte</Link>
      </div>
    );
  }

  const handleOpenWhatsapp = () => {
    if (whatsappLink) {
      window.open(whatsappLink, '_blank');
    } else {
      window.open('https://wa.me/212600000001', '_blank');
    }
  };

  return (
    <div className="w-full py-12 md:py-16 flex items-center justify-center px-margin-mobile md:px-margin-desktop">
      <div className="w-full max-w-2xl bg-surface-container-lowest rounded-3xl shadow-[0_8px_24px_rgba(231,111,81,0.08)] p-6 md:p-12 flex flex-col items-center text-center relative overflow-hidden border border-outline-variant/20">
        {/* Decorative Top Accent */}
        <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-primary to-secondary-container" />

        {/* Success Icon */}
        <div className="w-24 h-24 rounded-full bg-primary-container/20 flex items-center justify-center mb-4 mt-2">
          <div className="w-16 h-16 rounded-full bg-primary flex items-center justify-center shadow-lg">
            <span
              className="material-symbols-outlined text-on-primary text-4xl"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              check
            </span>
          </div>
        </div>

        {/* Headlines */}
        <h1 className="font-display font-bold text-2xl md:text-3xl text-on-surface mb-2 tracking-tight">
          Votre commande est en route !
        </h1>
        <p className="font-body-md text-sm md:text-base text-on-surface-variant max-w-md mb-8 leading-relaxed">
          Merci de votre confiance. Votre commande{' '}
          <span className="font-bold text-primary">{orderId}</span> a été enregistrée par notre équipe.
        </p>

        {/* Total Amount Box */}
        <div className="bg-surface-container w-full rounded-2xl p-4 md:p-5 flex justify-between items-center mb-8 border border-outline-variant/30 shadow-sm">
          <span className="font-body-lg text-sm md:text-base text-on-surface font-medium">
            Montant Total
          </span>
          <span className="font-display text-xl md:text-2xl text-primary font-bold">
            {totalAmount}
          </span>
        </div>

        {/* Timeline */}
        <div className="w-full relative py-4 mb-10">
          {/* Progress Line Desktop */}
          <div className="absolute top-1/2 left-6 right-6 h-[2px] bg-outline-variant/30 -translate-y-1/2 z-0 hidden sm:block" />
          <div className="absolute top-1/2 left-6 w-[25%] h-[2px] bg-primary -translate-y-1/2 z-0 hidden sm:block" />

          <div className="flex flex-col sm:flex-row justify-between relative z-10 gap-4 sm:gap-0">
            {/* Step 1 (Active) */}
            <div className="flex flex-row sm:flex-col items-center gap-3 sm:gap-2">
              <div className="w-9 h-9 rounded-full bg-primary text-on-primary flex items-center justify-center shadow-md">
                <span
                  className="material-symbols-outlined text-sm"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  receipt_long
                </span>
              </div>
              <span className="font-label-md text-xs font-bold text-primary uppercase tracking-wider text-left sm:text-center">
                Commande reçue
              </span>
            </div>

            {/* Step 2 */}
            <div className="flex flex-row sm:flex-col items-center gap-3 sm:gap-2 opacity-60">
              <div className="w-9 h-9 rounded-full bg-surface-container-highest border border-outline-variant text-on-surface-variant flex items-center justify-center">
                <span className="material-symbols-outlined text-sm">skillet</span>
              </div>
              <span className="font-label-md text-xs text-on-surface-variant uppercase tracking-wider text-left sm:text-center">
                En préparation
              </span>
            </div>

            {/* Step 3 */}
            <div className="flex flex-row sm:flex-col items-center gap-3 sm:gap-2 opacity-60">
              <div className="w-9 h-9 rounded-full bg-surface-container-highest border border-outline-variant text-on-surface-variant flex items-center justify-center">
                <span className="material-symbols-outlined text-sm">two_wheeler</span>
              </div>
              <span className="font-label-md text-xs text-on-surface-variant uppercase tracking-wider text-left sm:text-center">
                En livraison
              </span>
            </div>

            {/* Step 4 */}
            <div className="flex flex-row sm:flex-col items-center gap-3 sm:gap-2 opacity-60">
              <div className="w-9 h-9 rounded-full bg-surface-container-highest border border-outline-variant text-on-surface-variant flex items-center justify-center">
                <span className="material-symbols-outlined text-sm">restaurant</span>
              </div>
              <span className="font-label-md text-xs text-on-surface-variant uppercase tracking-wider text-left sm:text-center">
                Dégustée !
              </span>
            </div>
          </div>
        </div>

        {/* Action CTAs */}
        <div className="w-full flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            to="/menu"
            className="bg-primary text-on-primary font-label-md text-xs md:text-sm px-8 py-3.5 rounded-full shadow-[0_8px_20px_rgba(163,61,35,0.25)] hover:opacity-90 transition-all uppercase tracking-wider text-center active:scale-95"
          >
            Retour au Menu
          </Link>
          <button
            onClick={handleOpenWhatsapp}
            className="bg-surface-container-lowest text-secondary border border-outline font-label-md text-xs md:text-sm px-8 py-3.5 rounded-full hover:border-primary hover:text-primary transition-all flex items-center justify-center gap-2 uppercase tracking-wider shadow-sm active:scale-95"
          >
            <span className="material-symbols-outlined text-[18px] text-tertiary">chat</span>
            Suivre sur WhatsApp
          </button>
        </div>
      </div>
    </div>
  );
};

export default OrderConfirmation;
