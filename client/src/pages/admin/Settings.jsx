import { useEffect, useState } from 'react';
import { adminSettingsAPI } from '../../services/api';

const Settings = () => {
  const [activeTab, setActiveTab] = useState('general');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const [formData, setFormData] = useState({
    shop_name: '',
    shop_phone: '',
    shop_description: '',
    shop_logo: '',
    opening_time: '09:00',
    closing_time: '22:00',
    
    email_enabled: false,
    email_host: '',
    email_port: '',
    email_user: '',
    email_password: '',
    
    whatsapp_enabled: false,
    whatsapp_account: '',
    whatsapp_token: '',
    whatsapp_business_phone: '',
    
    min_order_amount: '50',
    prep_time_estimate: '30-45 min',
    success_message: '',
    
    delivery_enabled: true,
    pickup_enabled: true,
    delivery_fee: '15',
    delivery_radius: '10'
  });

  const tabs = [
    { key: 'general', label: 'Général', icon: 'store' },
    { key: 'notifications', label: 'Notifications', icon: 'notifications' },
    { key: 'orders', label: 'Commandes', icon: 'receipt_long' },
    { key: 'services', label: 'Services de livraison', icon: 'local_shipping' }
  ];

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const response = await adminSettingsAPI.get();
      if (response.data) {
        setFormData((current) => ({
          ...current,
          ...response.data,
          email_enabled: response.data.email_enabled === true || response.data.email_enabled === 'true',
          whatsapp_enabled: response.data.whatsapp_enabled === true || response.data.whatsapp_enabled === 'true',
          delivery_enabled: response.data.delivery_enabled === true || response.data.delivery_enabled === 'true',
          pickup_enabled: response.data.pickup_enabled === true || response.data.pickup_enabled === 'true',
          min_order_amount: response.data.min_order_cents
            ? String(Number(response.data.min_order_cents) / 100)
            : current.min_order_amount,
          delivery_fee: response.data.delivery_fee_cents
            ? String(Number(response.data.delivery_fee_cents) / 100)
            : current.delivery_fee
        }));
      }
    } catch (error) {
      console.error('Erreur:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrorMessage('');
    setSuccessMessage('');

    try {
      const payload = {
        shop_name: formData.shop_name,
        shop_phone: formData.shop_phone,
        shop_description: formData.shop_description,
        opening_time: formData.opening_time,
        closing_time: formData.closing_time,
        min_order_cents: Math.round(Number(formData.min_order_amount || 0) * 100),
        prep_time_estimate: formData.prep_time_estimate,
        success_message: formData.success_message,
        delivery_enabled: formData.delivery_enabled,
        pickup_enabled: formData.pickup_enabled,
        delivery_fee_cents: Math.round(Number(formData.delivery_fee || 0) * 100),
        delivery_radius: formData.delivery_radius
      };
      await adminSettingsAPI.update(payload);
      setSuccessMessage('Paramètres enregistrés avec succès');
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (error) {
      setErrorMessage(error.response?.data?.error || 'Erreur lors de l\'enregistrement');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-[#E76F51] border-t-transparent mb-4"></div>
          <p className="text-gray-600">Chargement...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="font-heading font-bold text-3xl text-[#091d2e]">Paramètres Boutique</h1>
        <p className="text-gray-600 text-sm mt-1">Gérez les informations de base de votre boutique</p>
      </div>

      {/* Messages */}
      {successMessage && (
        <div className="bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded-xl flex items-center gap-2">
          <span className="material-symbols-outlined">check_circle</span>
          <span>{successMessage}</span>
        </div>
      )}
      {errorMessage && (
        <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-xl flex items-center gap-2">
          <span className="material-symbols-outlined">error</span>
          <span>{errorMessage}</span>
        </div>
      )}

      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
        {/* Tabs */}
        <div className="border-b border-gray-200">
          <div className="flex">
            {tabs.map(tab => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`flex-1 px-6 py-4 font-medium text-sm transition-colors flex items-center justify-center gap-2 ${
                  activeTab === tab.key
                    ? 'text-[#E76F51] border-b-2 border-[#E76F51] bg-[#FFF8F5]'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                }`}
              >
                <span className="material-symbols-outlined text-lg">{tab.icon}</span>
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <form onSubmit={handleSubmit} className="p-8">
          {/* Tab: General */}
          {activeTab === 'general' && (
            <div className="space-y-6 max-w-3xl">
              <div className="flex items-center gap-3 mb-6">
                <span className="material-symbols-outlined text-[#E76F51] text-2xl">store</span>
                <h2 className="font-heading font-bold text-xl text-[#091d2e]">Informations Générales</h2>
              </div>
              <p className="text-sm text-gray-600 -mt-4 mb-6">Gérez les informations de base de votre boutique.</p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Nom de la Boutique</label>
                  <input
                    type="text"
                    name="shop_name"
                    value={formData.shop_name}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:border-[#E76F51] focus:outline-none focus:ring-2 focus:ring-[#E76F51]/20"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Téléphone</label>
                  <input
                    type="text"
                    name="shop_phone"
                    value={formData.shop_phone}
                    onChange={handleChange}
                    placeholder="+212 6 00 00 00 00"
                    className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:border-[#E76F51] focus:outline-none focus:ring-2 focus:ring-[#E76F51]/20"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                <textarea
                  name="shop_description"
                  value={formData.shop_description}
                  onChange={handleChange}
                  rows={3}
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:border-[#E76F51] focus:outline-none focus:ring-2 focus:ring-[#E76F51]/20 resize-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Logo URL / Image</label>
                <div className="flex gap-3">
                  <input
                    type="text"
                    name="shop_logo"
                    value={formData.shop_logo}
                    onChange={handleChange}
                    placeholder="https://example.com/logo.png"
                    className="flex-1 px-4 py-3 border border-gray-200 rounded-lg focus:border-[#E76F51] focus:outline-none focus:ring-2 focus:ring-[#E76F51]/20"
                  />
                  <button
                    type="button"
                    className="px-6 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors"
                  >
                    Parcourir...
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Horaires d'ouverture standards</label>
                <div className="flex items-center gap-3">
                  <span className="text-sm text-gray-600">De</span>
                  <input
                    type="time"
                    name="opening_time"
                    value={formData.opening_time}
                    onChange={handleChange}
                    className="px-4 py-3 border border-gray-200 rounded-lg focus:border-[#E76F51] focus:outline-none focus:ring-2 focus:ring-[#E76F51]/20"
                  />
                  <span className="text-sm text-gray-600">à</span>
                  <input
                    type="time"
                    name="closing_time"
                    value={formData.closing_time}
                    onChange={handleChange}
                    className="px-4 py-3 border border-gray-200 rounded-lg focus:border-[#E76F51] focus:outline-none focus:ring-2 focus:ring-[#E76F51]/20"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Tab: Notifications */}
          {activeTab === 'notifications' && (
            <div className="space-y-8 max-w-3xl">
              {/* Email */}
              <div className="border border-gray-200 rounded-xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <span className="material-symbols-outlined text-[#E76F51] text-2xl">email</span>
                    <h3 className="font-semibold text-lg text-[#091d2e]">Email (SMTP)</h3>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      name="email_enabled"
                      checked={formData.email_enabled}
                      onChange={handleChange}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-[#E76F51]/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#3DA477]"></div>
                  </label>
                </div>

                {formData.email_enabled && (
                  <div className="space-y-4 mt-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Host</label>
                        <input
                          type="text"
                          name="email_host"
                          value={formData.email_host}
                          onChange={handleChange}
                          placeholder="smtp.mailtrap.io"
                          className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:border-[#E76F51] focus:outline-none focus:ring-2 focus:ring-[#E76F51]/20"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Port</label>
                        <input
                          type="text"
                          name="email_port"
                          value={formData.email_port}
                          onChange={handleChange}
                          placeholder="2525"
                          className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:border-[#E76F51] focus:outline-none focus:ring-2 focus:ring-[#E76F51]/20"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">User</label>
                        <input
                          type="text"
                          name="email_user"
                          value={formData.email_user}
                          onChange={handleChange}
                          placeholder="user_123"
                          className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:border-[#E76F51] focus:outline-none focus:ring-2 focus:ring-[#E76F51]/20"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">App Key / Password</label>
                        <input
                          type="password"
                          name="email_password"
                          value={formData.email_password}
                          onChange={handleChange}
                          placeholder="•••••••"
                          className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:border-[#E76F51] focus:outline-none focus:ring-2 focus:ring-[#E76F51]/20"
                        />
                      </div>
                    </div>
                    <button
                      type="button"
                      className="px-4 py-2 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors text-sm font-medium flex items-center gap-2"
                    >
                      <span className="material-symbols-outlined text-sm">send</span>
                      Tester l'envoi
                    </button>
                  </div>
                )}
              </div>

              {/* WhatsApp */}
              <div className="border border-gray-200 rounded-xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <span className="material-symbols-outlined text-[#E76F51] text-2xl">chat</span>
                    <div>
                      <h3 className="font-semibold text-lg text-[#091d2e]">WhatsApp</h3>
                      <p className="text-xs text-gray-500">(via Twilio)</p>
                    </div>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      name="whatsapp_enabled"
                      checked={formData.whatsapp_enabled}
                      onChange={handleChange}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-[#E76F51]/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#3DA477]"></div>
                  </label>
                </div>

                {formData.whatsapp_enabled && (
                  <div className="space-y-4 mt-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Account SID</label>
                      <input
                        type="text"
                        name="whatsapp_account"
                        value={formData.whatsapp_account}
                        onChange={handleChange}
                        placeholder="ACxxxxxxxxxxxxxxxx"
                        className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:border-[#E76F51] focus:outline-none focus:ring-2 focus:ring-[#E76F51]/20"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Auth Token</label>
                      <input
                        type="password"
                        name="whatsapp_token"
                        value={formData.whatsapp_token}
                        onChange={handleChange}
                        placeholder="•••••••"
                        className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:border-[#E76F51] focus:outline-none focus:ring-2 focus:ring-[#E76F51]/20"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Business Phone</label>
                      <input
                        type="text"
                        name="whatsapp_business_phone"
                        value={formData.whatsapp_business_phone}
                        onChange={handleChange}
                        placeholder="+1234567890"
                        className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:border-[#E76F51] focus:outline-none focus:ring-2 focus:ring-[#E76F51]/20"
                      />
                    </div>
                    <button
                      type="button"
                      className="px-4 py-2 bg-green-50 text-green-700 rounded-lg hover:bg-green-100 transition-colors text-sm font-medium flex items-center gap-2"
                    >
                      <span className="material-symbols-outlined text-sm">send</span>
                      Tester la connexion
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Tab: Orders */}
          {activeTab === 'orders' && (
            <div className="space-y-6 max-w-3xl">
              <div className="flex items-center gap-3 mb-6">
                <span className="material-symbols-outlined text-[#E76F51] text-2xl">receipt_long</span>
                <h2 className="font-heading font-bold text-xl text-[#091d2e]">Configuration des Commandes</h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Montant minimum (DH)</label>
                  <input
                    type="number"
                    name="min_order_amount"
                    value={formData.min_order_amount}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:border-[#E76F51] focus:outline-none focus:ring-2 focus:ring-[#E76F51]/20"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Temps de prép. estimé</label>
                  <input
                    type="text"
                    name="prep_time_estimate"
                    value={formData.prep_time_estimate}
                    onChange={handleChange}
                    placeholder="30-45 min"
                    className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:border-[#E76F51] focus:outline-none focus:ring-2 focus:ring-[#E76F51]/20"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Message client après validation</label>
                <textarea
                  name="success_message"
                  value={formData.success_message}
                  onChange={handleChange}
                  rows={3}
                  placeholder="Merci pour votre commande ! Nous la préparons avec soin."
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:border-[#E76F51] focus:outline-none focus:ring-2 focus:ring-[#E76F51]/20 resize-none"
                />
              </div>
            </div>
          )}

          {/* Tab: Services */}
          {activeTab === 'services' && (
            <div className="space-y-6 max-w-3xl">
              <div className="flex items-center gap-3 mb-6">
                <span className="material-symbols-outlined text-[#E76F51] text-2xl">local_shipping</span>
                <h2 className="font-heading font-bold text-xl text-[#091d2e]">Services de Livraison</h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="border border-gray-200 rounded-xl p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <input
                      type="checkbox"
                      id="delivery"
                      name="delivery_enabled"
                      checked={formData.delivery_enabled}
                      onChange={handleChange}
                      className="w-5 h-5 accent-[#E76F51]"
                    />
                    <label htmlFor="delivery" className="font-semibold text-[#091d2e] cursor-pointer">Livraison à domicile</label>
                  </div>
                  {formData.delivery_enabled && (
                    <div className="space-y-4 pl-8">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Frais de livraison (DH)</label>
                        <input
                          type="number"
                          name="delivery_fee"
                          value={formData.delivery_fee}
                          onChange={handleChange}
                          className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:border-[#E76F51] focus:outline-none focus:ring-2 focus:ring-[#E76F51]/20"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Rayon d'action (km)</label>
                        <input
                          type="number"
                          name="delivery_radius"
                          value={formData.delivery_radius}
                          onChange={handleChange}
                          className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:border-[#E76F51] focus:outline-none focus:ring-2 focus:ring-[#E76F51]/20"
                        />
                      </div>
                    </div>
                  )}
                </div>

                <div className="border border-gray-200 rounded-xl p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <input
                      type="checkbox"
                      id="pickup"
                      name="pickup_enabled"
                      checked={formData.pickup_enabled}
                      onChange={handleChange}
                      className="w-5 h-5 accent-[#E76F51]"
                    />
                    <label htmlFor="pickup" className="font-semibold text-[#091d2e] cursor-pointer">À emporter (Pickup)</label>
                  </div>
                  <p className="text-sm text-gray-600 pl-8">Les clients peuvent venir récupérer leur commande sur place.</p>
                </div>
              </div>
            </div>
          )}

          {/* Submit Button */}
          <div className="flex gap-3 pt-8 border-t border-gray-200">
            <button
              type="button"
              className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-8 py-3 bg-[#E76F51] hover:bg-[#D65D3F] text-white rounded-lg font-medium disabled:opacity-50 transition-all flex items-center gap-2"
            >
              {saving ? (
                <>
                  <span className="animate-spin inline-block w-4 h-4 border-2 border-current border-t-transparent rounded-full"></span>
                  Enregistrement...
                </>
              ) : (
                <>
                  <span className="material-symbols-outlined">save</span>
                  Enregistrer les modifications
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Settings;
