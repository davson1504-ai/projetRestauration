import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { ordersAPI, settingsAPI } from '../services/api';
import { formatPrice } from '../utils/format';

const DELIVERY_FEE_CENTS = 2000; // 20 DH

const CITIES = [
  'Casablanca',
  'Rabat',
  'Marrakech',
  'Tanger',
  'Fès',
  'Agadir'
];

const Checkout = () => {
  const { user } = useAuth();
  const { cartItems, getTotal, clearCart } = useCart();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    prenom: user?.first_name || '',
    nom: user?.last_name || '',
    phone: user?.phone ? user.phone.replace('+212', '') : '',
    adresse: user?.address || '',
    ville: 'Casablanca',
    notes: ''
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  if (!cartItems || cartItems.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-margin-mobile py-20 text-center">
        <div className="w-20 h-20 bg-primary-container/10 rounded-full flex items-center justify-center mx-auto mb-4 text-primary">
          <span className="material-symbols-outlined text-4xl">shopping_cart</span>
        </div>
        <h1 className="font-display font-bold text-3xl text-on-surface mb-2">
          Votre panier est vide
        </h1>
        <p className="font-body-md text-on-surface-variant mb-6">
          Découvrez nos délicieuses spécialités ouest-africaines pour commencer votre commande.
        </p>
        <Link to="/menu" className="btn-primary inline-block">
          Explorer la carte
        </Link>
      </div>
    );
  }

  const subtotalCents = getTotal();
  const totalCents = subtotalCents + DELIVERY_FEE_CENTS;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.prenom.trim() || !formData.nom.trim()) {
      setError('Veuillez renseigner votre prénom et votre nom');
      return;
    }

    if (!formData.phone.trim()) {
      setError('Veuillez renseigner votre numéro de téléphone');
      return;
    }

    if (!formData.adresse.trim()) {
      setError('Veuillez renseigner votre adresse de livraison');
      return;
    }

    // Format phone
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

    const generatedOrderRef = `CS-2024-${Math.floor(1000 + Math.random() * 9000)}`;

    try {
      let backendOrderId = generatedOrderRef;
      let backendWhatsappLink = null;

      // If user is authenticated, register order in backend
      try {
        const items = cartItems.map((item) => ({
          dishId: item.dish.id,
          quantity: item.quantity,
          selectedOptions: item.selectedOptions || []
        }));

        const response = await ordersAPI.create({
          items,
          deliveryAddress: `${formData.adresse}, ${formData.ville}`,
          notes: formData.notes.trim() || null
        });

        if (response.data?.orderId) {
          backendOrderId = `#CS-${response.data.orderId}`;
        }
        if (response.data?.whatsappLink) {
          backendWhatsappLink = response.data.whatsappLink;
        }
      } catch (backendErr) {
        console.warn('Backend order recording skipped or guest mode:', backendErr);
      }

      // Build structured WhatsApp message
      const itemsListText = cartItems
        .map((item) => {
          let line = `• *${item.quantity}x ${item.dish.name}* (${formatPrice(item.unitPrice * item.quantity)})`;
          if (item.optionDetails && item.optionDetails.length > 0) {
            line += `\n   _Options : ${item.optionDetails.map((o) => o.name).join(', ')}_`;
          }
          return line;
        })
        .join('\n');

      const whatsappText = `*🍽️ NOUVELLE COMMANDE - CHOP & SPICE*
----------------------------------
*N° Commande :* ${backendOrderId}
*Client :* ${formData.prenom} ${formData.nom}
*Téléphone :* ${cleanPhone}
*Adresse :* ${formData.adresse}, ${formData.ville}
${formData.notes ? `*Instructions :* ${formData.notes}\n` : ''}
*Articles commandés :*
${itemsListText}
----------------------------------
*Sous-total :* ${formatPrice(subtotalCents)}
*Livraison :* ${formatPrice(DELIVERY_FEE_CENTS)}
*TOTAL :* ${formatPrice(totalCents)}
----------------------------------
_Merci de bien vouloir confirmer la préparation et l'heure de livraison._`;

      const whatsappNumber = '212600000001';
      const whatsappUrl = backendWhatsappLink || `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(whatsappText)}`;

      // Clear cart
      clearCart();

      // Open WhatsApp
      window.open(whatsappUrl, '_blank');

      // Navigate to Confirmation Page
      navigate('/commande-confirmee', {
        state: {
          orderId: backendOrderId,
          totalAmount: formatPrice(totalCents),
          whatsappLink: whatsappUrl,
          items: cartItems,
          customerName: `${formData.prenom} ${formData.nom}`,
          address: `${formData.adresse}, ${formData.ville}`
        }
      });
    } catch (err) {
      setError('Une erreur est survenue lors de la validation');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full py-8 md:py-12">
      <main className="max-w-7xl mx-auto px-margin-mobile md:px-margin-desktop grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
        {/* Left Column: Delivery Form */}
        <div className="md:col-span-7 bg-surface-container-lowest p-6 md:p-8 rounded-3xl shadow-[0px_4px_12px_rgba(231,111,81,0.08)] border border-outline-variant/20">
          <h1 className="font-display font-bold text-2xl md:text-3xl text-on-surface mb-6">
            Détails de Livraison
          </h1>

          {error && (
            <div className="bg-error-container text-on-error-container px-4 py-3 rounded-2xl text-sm font-medium border border-error/20 mb-6 flex items-center gap-2">
              <span className="material-symbols-outlined text-[18px]">error</span>
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Prénom & Nom */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label
                  className="block font-label-md text-xs font-semibold text-on-surface-variant"
                  htmlFor="prenom"
                >
                  Prénom
                </label>
                <input
                  id="prenom"
                  name="prenom"
                  type="text"
                  value={formData.prenom}
                  onChange={handleChange}
                  placeholder="Votre prénom"
                  required
                  className="w-full bg-surface border border-outline-variant/50 rounded-xl py-2.5 px-4 text-on-surface font-body-md text-sm focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none transition-all"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  className="block font-label-md text-xs font-semibold text-on-surface-variant"
                  htmlFor="nom"
                >
                  Nom
                </label>
                <input
                  id="nom"
                  name="nom"
                  type="text"
                  value={formData.nom}
                  onChange={handleChange}
                  placeholder="Votre nom"
                  required
                  className="w-full bg-surface border border-outline-variant/50 rounded-xl py-2.5 px-4 text-on-surface font-body-md text-sm focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none transition-all"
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
                <span className="inline-flex items-center px-3.5 text-on-surface-variant bg-surface-variant/70 border border-r-0 border-outline-variant/50 rounded-l-xl font-label-md text-sm font-semibold">
                  +212
                </span>
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="6 XX XX XX XX"
                  required
                  className="w-full bg-surface border border-outline-variant/50 rounded-r-xl py-2.5 px-4 text-on-surface font-body-md text-sm focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none transition-all"
                />
              </div>
            </div>

            {/* Adresse */}
            <div className="space-y-1.5">
              <label
                className="block font-label-md text-xs font-semibold text-on-surface-variant"
                htmlFor="adresse"
              >
                Adresse de Livraison (Maroc)
              </label>
              <input
                id="adresse"
                name="adresse"
                type="text"
                value={formData.adresse}
                onChange={handleChange}
                placeholder="Numéro, Rue, Quartier"
                required
                className="w-full bg-surface border border-outline-variant/50 rounded-xl py-2.5 px-4 text-on-surface font-body-md text-sm focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none transition-all"
              />
            </div>

            {/* Ville */}
            <div className="space-y-1.5">
              <label
                className="block font-label-md text-xs font-semibold text-on-surface-variant"
                htmlFor="ville"
              >
                Ville
              </label>
              <select
                id="ville"
                name="ville"
                value={formData.ville}
                onChange={handleChange}
                className="w-full bg-surface border border-outline-variant/50 rounded-xl py-2.5 px-4 text-on-surface font-body-md text-sm focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none transition-all cursor-pointer"
              >
                {CITIES.map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </select>
            </div>

            {/* Notes spéciales */}
            <div className="space-y-1.5">
              <label
                className="block font-label-md text-xs font-semibold text-on-surface-variant"
                htmlFor="notes"
              >
                Notes spéciales
              </label>
              <textarea
                id="notes"
                name="notes"
                rows="3"
                value={formData.notes}
                onChange={handleChange}
                placeholder="Ex: Sans piment fort, code porte, étage, etc."
                className="w-full bg-surface border border-outline-variant/50 rounded-xl py-2.5 px-4 text-on-surface font-body-md text-sm focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none transition-all"
              />
            </div>

            {/* Hidden submit trigger for keyboard enter */}
            <button type="submit" className="hidden" />
          </form>
        </div>

        {/* Right Column: Order Summary & WhatsApp Action */}
        <div className="md:col-span-5 space-y-6">
          {/* Summary Card */}
          <div className="bg-surface-container-lowest rounded-3xl shadow-[0px_12px_24px_rgba(231,111,81,0.1)] overflow-hidden border border-outline-variant/20">
            <div
              className="bg-cover bg-center w-full h-48 relative"
              style={{
                backgroundImage: `url('https://lh3.googleusercontent.com/aida-public/AB6AXuDGW2S2cTYJgmz5w04svcp5eeFH-PSqyg7Jz0m28ExKdhJp51s_npn_kJ4hQkQXi4ruHKaUqyQfpzQX632d3F28K3E_E-UAM1mWHdgLv-6SwNOsCNTLNDtfQDoBmx0zhRATL_xVmEbZC7gHb30ZIC3ILx6q1R16IxolDBjNVcC6k0w2z5PBjMO-grhbZumhKA2tprwBW0bgc6MkdbrNdiu0vngP25WXrsY0OB5EmmLNBzVYQAN7plplZg')`
              }}
            >
              <div className="absolute inset-0 bg-gradient-to-t from-surface-container-lowest/80 to-transparent" />
            </div>

            <div className="p-6">
              <h2 className="font-display font-bold text-xl text-on-surface mb-4">
                Résumé de la commande
              </h2>

              <ul className="space-y-3 mb-6 max-h-64 overflow-y-auto pr-1">
                {cartItems.map((item, index) => (
                  <li
                    key={index}
                    className="flex justify-between items-start font-body-md text-sm border-b border-dashed border-outline-variant/40 pb-3"
                  >
                    <div>
                      <span className="font-semibold text-on-surface">{item.dish.name}</span>
                      <div className="text-on-surface-variant text-xs mt-0.5">
                        Quantité : x{item.quantity}
                      </div>
                      {item.optionDetails && item.optionDetails.length > 0 && (
                        <div className="text-[11px] text-primary mt-0.5">
                          + {item.optionDetails.map((opt) => opt.name).join(', ')}
                        </div>
                      )}
                    </div>
                    <span className="font-bold text-primary-container whitespace-nowrap ml-2">
                      {formatPrice(item.unitPrice * item.quantity)}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="space-y-2 text-sm text-on-surface-variant mb-4">
                <div className="flex justify-between">
                  <span>Sous-total</span>
                  <span className="font-medium text-on-surface">
                    {formatPrice(subtotalCents)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Livraison</span>
                  <span className="font-medium text-on-surface">
                    {formatPrice(DELIVERY_FEE_CENTS)}
                  </span>
                </div>
              </div>

              <div className="flex justify-between items-center border-t border-outline-variant/30 pt-4 mt-2">
                <span className="font-display font-bold text-lg text-on-surface">Total</span>
                <span className="font-display text-2xl font-bold text-primary">
                  {formatPrice(totalCents)}
                </span>
              </div>
            </div>
          </div>

          {/* WhatsApp Integration Action Box */}
          <div className="bg-[#e8f5e9] border border-[#a5d6a7] p-6 rounded-3xl text-center space-y-4 shadow-sm">
            <p className="font-body-md text-xs md:text-sm text-[#2e7d32] leading-relaxed">
              Votre commande sera pré-remplie sur WhatsApp pour un traitement rapide et personnalisé.
            </p>
            <button
              onClick={handleSubmit}
              disabled={loading}
              className="w-full bg-[#25D366] hover:bg-[#128C7E] text-white font-label-md text-sm py-3.5 px-6 rounded-full flex items-center justify-center gap-2 transition-all duration-300 shadow-md active:scale-95 disabled:opacity-50"
            >
              <span className="material-symbols-outlined text-[20px]">send</span>
              <span>{loading ? 'Traitement...' : 'Commander sur WhatsApp'}</span>
            </button>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Checkout;

