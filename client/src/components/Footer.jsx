import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  return (
    <footer className="w-full rounded-t-xl bg-surface-container-highest relative overflow-hidden mt-16 py-xl px-margin-mobile md:px-margin-desktop border-t border-outline-variant/30">
      <div className="absolute inset-0 pointer-events-none bogolan-pattern opacity-10"></div>
      
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-lg relative z-10 items-start">
        {/* Brand & Description */}
        <div>
          <div className="font-headline-md text-headline-md text-primary mb-sm font-bold font-display">
            Chop &amp; Spice
          </div>
          <p className="font-body-md text-body-md text-on-surface-variant max-w-sm">
            © {currentYear} Chop &amp; Spice Maroc. Saveurs d'Afrique de l'Ouest au cœur du Maghreb.
          </p>
        </div>

        {/* Quick Links */}
        <div className="flex flex-col gap-2.5">
          <a
            href="https://instagram.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-on-surface-variant hover:text-primary transition-colors font-body-md text-body-md"
          >
            Instagram
          </a>
          <a
            href="https://wa.me/212600000001"
            target="_blank"
            rel="noopener noreferrer"
            className="text-on-surface-variant hover:text-primary transition-colors font-body-md text-body-md"
          >
            WhatsApp
          </a>
          <Link
            to="/menu"
            className="text-on-surface-variant hover:text-primary transition-colors font-body-md text-body-md"
          >
            Nos Cuisines
          </Link>
          <Link
            to="/contact"
            className="text-on-surface-variant hover:text-primary transition-colors font-body-md text-body-md"
          >
            Contact
          </Link>
        </div>

        {/* Back to top Button */}
        <div className="flex flex-col items-start md:items-end justify-center">
          <button
            onClick={scrollToTop}
            className="bg-surface-container-lowest border border-outline text-on-surface rounded-full px-md py-sm font-label-md text-label-md hover:border-primary-container hover:text-primary transition-all shadow-sm flex items-center gap-xs active:scale-95"
          >
            <span className="material-symbols-outlined text-[18px]">arrow_upward</span>
            Retour en haut
          </button>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

