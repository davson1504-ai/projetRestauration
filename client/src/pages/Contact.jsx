import React, { useEffect, useState } from 'react';
import { settingsAPI } from '../services/api';
import { formatPhone } from '../utils/format';

const Contact = () => {
  const [settings, setSettings] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const response = await settingsAPI.getAll();
        setSettings(response.data);
      } catch (error) {
        console.error('Erreur lors du chargement des paramètres:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchSettings();
  }, []);

  const handleWhatsAppClick = () => {
    const phone = settings.whatsapp_number?.replace('+', '') || '212600000001';
    const message = encodeURIComponent('Bonjour, j\'aimerais avoir plus d\'informations sur Darna Délices.');
    window.open(`https://wa.me/${phone}?text=${message}`, '_blank');
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-16">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-terracotta border-t-transparent"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12">
      {/* En-tête */}
      <div className="text-center mb-12">
        <h1 className="section-title">Contactez-nous</h1>
        <p className="section-subtitle">
          Nous sommes là pour répondre à toutes vos questions
        </p>
      </div>

      <div className="max-w-5xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Informations de contact */}
          <div className="bg-white rounded-xl shadow-lg p-8">
            <h2 className="text-2xl font-bold text-navy mb-6">Nos coordonnées</h2>
            
            <div className="space-y-6">
              {/* Téléphone */}
              <div className="flex items-start space-x-4">
                <div className="bg-terracotta/10 p-3 rounded-lg">
                  <svg className="h-6 w-6 text-terracotta" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-semibold text-navy mb-1">Téléphone</h3>
                  <p className="text-gray-600">
                    {formatPhone(settings.shop_phone || '+212600000001')}
                  </p>
                </div>
              </div>

              {/* Adresse */}
              <div className="flex items-start space-x-4">
                <div className="bg-spice/10 p-3 rounded-lg">
                  <svg className="h-6 w-6 text-spice" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-semibold text-navy mb-1">Adresse</h3>
                  <p className="text-gray-600">
                    {settings.shop_address || 'Casablanca, Maroc'}
                  </p>
                </div>
              </div>

              {/* Horaires */}
              <div className="flex items-start space-x-4">
                <div className="bg-olive/10 p-3 rounded-lg">
                  <svg className="h-6 w-6 text-olive" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-semibold text-navy mb-1">Horaires</h3>
                  <p className="text-gray-600">
                    Tous les jours
                  </p>
                  <p className="text-gray-600">
                    {settings.opening_time || '09:00'} - {settings.closing_time || '21:00'}
                  </p>
                </div>
              </div>

              {/* Livraison */}
              <div className="flex items-start space-x-4">
                <div className="bg-navy/10 p-3 rounded-lg">
                  <svg className="h-6 w-6 text-navy" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path d="M9 17a2 2 0 11-4 0 2 2 0 014 0zM19 17a2 2 0 11-4 0 2 2 0 014 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1M5 17a2 2 0 104 0m-4 0a2 2 0 114 0m6 0a2 2 0 104 0m-4 0a2 2 0 114 0" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-semibold text-navy mb-1">Livraison</h3>
                  <p className="text-gray-600">
                    {settings.delivery_info || 'Livraison disponible dans un rayon de 5 km'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Contact rapide */}
          <div className="space-y-6">
            {/* WhatsApp */}
            <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl shadow-lg p-8 text-white">
              <div className="flex items-center space-x-3 mb-4">
                <svg className="h-10 w-10" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
                </svg>
                <h2 className="text-2xl font-bold">WhatsApp</h2>
              </div>
              <p className="mb-6">
                Contactez-nous directement via WhatsApp pour une réponse rapide
              </p>
              <button
                onClick={handleWhatsAppClick}
                className="w-full bg-white text-green-600 hover:bg-green-50 font-bold py-3 px-6 rounded-lg transition-colors"
              >
                Ouvrir WhatsApp
              </button>
            </div>

            {/* Info supplémentaire */}
            <div className="bg-cream rounded-xl shadow-lg p-8 border-2 border-terracotta/20">
              <h2 className="text-2xl font-bold text-navy mb-4">
                Questions fréquentes
              </h2>
              <div className="space-y-4 text-gray-700">
                <div>
                  <h3 className="font-semibold text-navy">Comment passer commande ?</h3>
                  <p className="text-sm">
                    Inscrivez-vous, choisissez vos plats et envoyez votre commande via WhatsApp.
                  </p>
                </div>
                <div>
                  <h3 className="font-semibold text-navy">Quel est le délai de livraison ?</h3>
                  <p className="text-sm">
                    Généralement entre 30 et 60 minutes selon votre localisation.
                  </p>
                </div>
                <div>
                  <h3 className="font-semibold text-navy">Commande minimum ?</h3>
                  <p className="text-sm">
                    {settings.min_order_cents ? 
                      `${(parseInt(settings.min_order_cents) / 100).toFixed(2)} DH` : 
                      '50.00 DH'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;
