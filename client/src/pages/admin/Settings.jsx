import React, { useEffect, useState } from 'react';
import { adminSettingsAPI } from '../../services/api';

const Settings = () => {
  const [activeTab, setActiveTab] = useState('general');
  const [settings, setSettings] = useState({
    shop_name: 'Darna Délices',
    shop_phone: '+212 6 00 00 00 00',
    shop_description: 'Découvrez l\'authenticité de la cuisine marocaine. Des plats préparés avec passion et tradition.',
    shop_logo: 'https://example.com/logo.png',
    opening_time: '09:00 AM',
    closing_time: '10:30 PM',
    email_host: 'smtp.mailtrap.io',
    email_port: '2525',
    email_user: 'user_123',
    email_password: '•••••••••',
    email_enabled: true,
    whatsapp_enabled: true,
    whatsapp_account: 'ACxxxxxxxxxxxxxxxx',
    whatsapp_token: '•••••••••',
    whatsapp_business_phone: '+1234567890',
    min_order_amount: '50',
    prep_time_estimate: '30-45 min',
    success_message: 'Merci pour votre commande ! Nous la préparons avec soin.',
    delivery_enabled: true,
    pickup_enabled: true,
    delivery_fee: '15',
    delivery_radius: '10'
  });
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setSettings({
      ...settings,
      [name]: type === 'checkbox' ? checked : value
    });
    setSuccess('');
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');

    try {
      await adminSettingsAPI.update(settings);
      setSuccess('✅ Paramètres enregistrés avec succès !');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Erreur lors de l\'enregistrement');
    } finally {
      setSaving(false);
    }
  };

  const tabs = [
    { id: 'general', label: 'Général', icon: '🏪' },
    { id: 'notifications', label: 'Notifications', icon: '📧' },
    { id: 'orders', label: 'Commandes', icon: '📦' },
    { id: 'delivery', label: 'Services de livraison', icon: '🚚' }
  ];

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-terracotta mb-1">Paramètres Boutique</h1>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-xl shadow-md mb-6 overflow-hidden">
        <div className="flex border-b border-gray-200">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 py-4 px-6 text-center font-medium transition-all ${
                activeTab === tab.id
                  ? 'border-b-2 border-terracotta text-terracotta bg-terracotta bg-opacity-5'
                  : 'text-gray-600 hover:text-navy'
              }`}
            >
              <span className="text-lg mr-2">{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Messages */}
      {success && (
        <div className="bg-green-50 border-l-4 border-green-500 text-green-700 px-6 py-4 rounded-lg mb-6">
          {success}
        </div>
      )}

      {error && (
        <div className="bg-red-50 border-l-4 border-red-500 text-red-700 px-6 py-4 rounded-lg mb-6">
          ❌ {error}
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-6">

        {/* ONGLET: GÉNÉRAL */}
        {activeTab === 'general' && (
          <div className="space-y-6">
            {/* Section: Informations Générales */}
            <div className="bg-white rounded-xl shadow-md p-6">
              <h3 className="text-lg font-bold text-navy mb-4 flex items-center">
                <span className="text-2xl mr-3">📋</span>
                Informations Générales
              </h3>
              <p className="text-gray-600 text-sm mb-6">Gérez les informations de base de votre boutique.</p>
              
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-navy mb-2">Nom de la Boutique</label>
                  <input
                    type="text"
                    name="shop_name"
                    value={settings.shop_name}
                    onChange={handleChange}
                    className="input-field w-full"
                    placeholder="Darna Délices"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-navy mb-2">Téléphone</label>
                  <input
                    type="tel"
                    name="shop_phone"
                    value={settings.shop_phone}
                    onChange={handleChange}
                    className="input-field w-full"
                    placeholder="+212 6 00 00 00 00"
                  />
                </div>
              </div>

              <div className="mt-6">
                <label className="block text-sm font-semibold text-navy mb-2">Description</label>
                <textarea
                  name="shop_description"
                  value={settings.shop_description}
                  onChange={handleChange}
                  className="input-field w-full"
                  rows="3"
                  placeholder="Décrivez votre boutique..."
                />
              </div>

              <div className="mt-6">
                <label className="block text-sm font-semibold text-navy mb-2">Logo URL / Image</label>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center bg-gray-50 hover:bg-gray-100 transition-colors">
                  <div className="text-4xl mb-2">🖼️</div>
                  <input
                    type="text"
                    name="shop_logo"
                    value={settings.shop_logo}
                    onChange={handleChange}
                    className="input-field w-full text-center"
                    placeholder="https://example.com/logo.png"
                  />
                  <button type="button" className="text-sm text-terracotta font-semibold mt-2 hover:underline">
                    Parcourir...
                  </button>
                </div>
              </div>
            </div>

            {/* Section: Horaires */}
            <div className="bg-white rounded-xl shadow-md p-6">
              <h3 className="text-lg font-bold text-navy mb-4 flex items-center">
                <span className="text-2xl mr-3">🕒</span>
                Horaires d'ouverture standards
              </h3>

              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-navy mb-2">De</label>
                  <input
                    type="time"
                    name="opening_time"
                    value={settings.opening_time}
                    onChange={handleChange}
                    className="input-field w-full"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-navy mb-2">À</label>
                  <input
                    type="time"
                    name="closing_time"
                    value={settings.closing_time}
                    onChange={handleChange}
                    className="input-field w-full"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ONGLET: NOTIFICATIONS */}
        {activeTab === 'notifications' && (
          <div className="space-y-6">
            {/* Section: Email SMTP */}
            <div className="bg-white rounded-xl shadow-md p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-navy flex items-center">
                  <span className="text-2xl mr-3">📧</span>
                  Email (SMTP)
                </h3>
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    name="email_enabled"
                    checked={settings.email_enabled}
                    onChange={handleChange}
                    className="w-5 h-5 rounded"
                  />
                  <span className="text-sm font-semibold text-navy">
                    {settings.email_enabled ? '✅ Activé' : '❌ Désactivé'}
                  </span>
                </label>
              </div>

              {settings.email_enabled && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-navy mb-2">Host</label>
                    <input
                      type="text"
                      name="email_host"
                      value={settings.email_host}
                      onChange={handleChange}
                      className="input-field w-full"
                      placeholder="smtp.mailtrap.io"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-navy mb-2">Port</label>
                      <input
                        type="text"
                        name="email_port"
                        value={settings.email_port}
                        onChange={handleChange}
                        className="input-field w-full"
                        placeholder="2525"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-navy mb-2">User</label>
                      <input
                        type="text"
                        name="email_user"
                        value={settings.email_user}
                        onChange={handleChange}
                        className="input-field w-full"
                        placeholder="user_123"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-navy mb-2">App Key / Password</label>
                    <input
                      type="password"
                      name="email_password"
                      value={settings.email_password}
                      onChange={handleChange}
                      className="input-field w-full"
                      placeholder="••••••••"
                    />
                  </div>

                  <button type="button" className="w-full bg-blue-100 text-blue-700 py-2 px-4 rounded-lg font-medium text-sm hover:bg-blue-200 transition-colors">
                    ▶ Tester l'envoi
                  </button>
                </div>
              )}
            </div>

            {/* Section: WhatsApp */}
            <div className="bg-white rounded-xl shadow-md p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-navy flex items-center">
                  <span className="text-2xl mr-3">💬</span>
                  WhatsApp
                </h3>
                <span className="text-xs text-gray-600">(Via Twilio)</span>
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    name="whatsapp_enabled"
                    checked={settings.whatsapp_enabled}
                    onChange={handleChange}
                    className="w-5 h-5 rounded"
                  />
                  <span className="text-sm font-semibold text-navy">
                    {settings.whatsapp_enabled ? '✅' : '❌'}
                  </span>
                </label>
              </div>

              {settings.whatsapp_enabled && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-navy mb-2">Account SID</label>
                    <input
                      type="text"
                      name="whatsapp_account"
                      value={settings.whatsapp_account}
                      onChange={handleChange}
                      className="input-field w-full"
                      placeholder="ACxxxxxxxxxxxxxxxx"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-navy mb-2">Auth Token</label>
                    <input
                      type="password"
                      name="whatsapp_token"
                      value={settings.whatsapp_token}
                      onChange={handleChange}
                      className="input-field w-full"
                      placeholder="••••••••"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-navy mb-2">Business Phone</label>
                    <input
                      type="tel"
                      name="whatsapp_business_phone"
                      value={settings.whatsapp_business_phone}
                      onChange={handleChange}
                      className="input-field w-full"
                      placeholder="+1234567890"
                    />
                  </div>

                  <button type="button" className="w-full bg-green-100 text-green-700 py-2 px-4 rounded-lg font-medium text-sm hover:bg-green-200 transition-colors">
                    ⚡ Tester la connexion
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ONGLET: COMMANDES */}
        {activeTab === 'orders' && (
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-md p-6">
              <h3 className="text-lg font-bold text-navy mb-4 flex items-center">
                <span className="text-2xl mr-3">📦</span>
                Paramètres des Commandes
              </h3>

              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-semibold text-navy mb-2">Montant minimum (DH)</label>
                  <input
                    type="number"
                    name="min_order_amount"
                    value={settings.min_order_amount}
                    onChange={handleChange}
                    className="input-field w-full"
                    placeholder="50"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-navy mb-2">Temps de prép. estimé</label>
                  <input
                    type="text"
                    name="prep_time_estimate"
                    value={settings.prep_time_estimate}
                    onChange={handleChange}
                    className="input-field w-full"
                    placeholder="30-45 min"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-navy mb-2">Message client après validation</label>
                  <textarea
                    name="success_message"
                    value={settings.success_message}
                    onChange={handleChange}
                    className="input-field w-full"
                    rows="3"
                    placeholder="Merci pour votre commande ! Nous la préparons avec soin."
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ONGLET: SERVICES DE LIVRAISON */}
        {activeTab === 'delivery' && (
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-md p-6">
              <h3 className="text-lg font-bold text-navy mb-4 flex items-center">
                <span className="text-2xl mr-3">🚚</span>
                Services de Livraison
              </h3>

              <div className="space-y-6">
                <div>
                  <label className="flex items-center space-x-3 cursor-pointer">
                    <input
                      type="checkbox"
                      name="delivery_enabled"
                      checked={settings.delivery_enabled}
                      onChange={handleChange}
                      className="w-5 h-5 rounded"
                    />
                    <span className="font-semibold text-navy">Livraison à domicile</span>
                  </label>
                </div>

                <div>
                  <label className="flex items-center space-x-3 cursor-pointer">
                    <input
                      type="checkbox"
                      name="pickup_enabled"
                      checked={settings.pickup_enabled}
                      onChange={handleChange}
                      className="w-5 h-5 rounded"
                    />
                    <span className="font-semibold text-navy">À emporter (Pickup)</span>
                  </label>
                </div>

                <hr className="my-4" />

                <div>
                  <label className="block text-sm font-semibold text-navy mb-2">Frais de livraison (DH)</label>
                  <input
                    type="number"
                    name="delivery_fee"
                    value={settings.delivery_fee}
                    onChange={handleChange}
                    className="input-field w-full"
                    placeholder="15"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-navy mb-2">Rayon d'action (km)</label>
                  <input
                    type="number"
                    name="delivery_radius"
                    value={settings.delivery_radius}
                    onChange={handleChange}
                    className="input-field w-full"
                    placeholder="10"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Boutons d'action */}
        <div className="flex gap-3 justify-end bg-white rounded-xl shadow-md p-6">
          <button
            type="button"
            onClick={() => setActiveTab('general')}
            className="btn-outline"
          >
            Annuler
          </button>
          <button
            type="submit"
            disabled={saving}
            className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {saving ? '⏳ Enregistrement...' : '💾 Enregistrer les modifications'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default Settings;
