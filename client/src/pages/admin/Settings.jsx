import React, { useEffect, useState } from 'react';
import { settingsAPI, adminSettingsAPI } from '../../services/api';

const Settings = () => {
  const [settings, setSettings] = useState({
    shop_name: '',
    shop_description: '',
    shop_phone: '',
    shop_address: '',
    whatsapp_number: '',
    opening_time: '',
    closing_time: '',
    is_open_override: '', // 'open', 'closed', ou '' (auto)
    currency: 'DH', // DH ou FCFA
    delivery_info: '',
    min_order_cents: ''
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const response = await settingsAPI.getAll();
      setSettings(response.data);
    } catch (err) {
      console.error('Erreur:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setSettings({
      ...settings,
      [e.target.name]: e.target.value
    });
    setSuccess('');
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSaving(true);

    try {
      await adminSettingsAPI.update(settings);
      setSuccess('Paramètres enregistrés avec succès !');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Erreur lors de l\'enregistrement');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-16">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-terracotta border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div>
      <h2 className="text-2xl font-bold text-navy mb-6">Paramètres de la Boutique</h2>

      <form onSubmit={handleSubmit} className="space-y-6">
        {success && (
          <div className="bg-green-50 border-2 border-green-200 text-green-700 px-4 py-3 rounded-lg">
            ✅ {success}
          </div>
        )}

        {error && (
          <div className="bg-red-50 border-2 border-red-200 text-red-700 px-4 py-3 rounded-lg">
            {error}
          </div>
        )}

        {/* Informations générales */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <h3 className="text-xl font-bold text-navy mb-4">🏡 Informations générales</h3>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-navy mb-2">
                Nom de la boutique
              </label>
              <input
                type="text"
                name="shop_name"
                value={settings.shop_name}
                onChange={handleChange}
                className="input-field"
                placeholder="Darna Délices"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-navy mb-2">
                Description
              </label>
              <textarea
                name="shop_description"
                value={settings.shop_description}
                onChange={handleChange}
                className="input-field"
                rows="2"
                placeholder="Plats faits maison marocains authentiques"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-navy mb-2">
                Adresse
              </label>
              <input
                type="text"
                name="shop_address"
                value={settings.shop_address}
                onChange={handleChange}
                className="input-field"
                placeholder="Casablanca, Maroc"
              />
            </div>
          </div>
        </div>

        {/* Contact */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <h3 className="text-xl font-bold text-navy mb-4">📱 Contact</h3>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-navy mb-2">
                Téléphone de la boutique
              </label>
              <input
                type="tel"
                name="shop_phone"
                value={settings.shop_phone}
                onChange={handleChange}
                className="input-field"
                placeholder="+212600000001"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-navy mb-2">
                Numéro WhatsApp (pour les commandes)
              </label>
              <input
                type="tel"
                name="whatsapp_number"
                value={settings.whatsapp_number}
                onChange={handleChange}
                className="input-field"
                placeholder="+212600000001"
              />
              <p className="text-xs text-gray-500 mt-1">
                Les clients enverront leurs commandes à ce numéro
              </p>
            </div>
          </div>
        </div>

        {/* Horaires */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <h3 className="text-xl font-bold text-navy mb-4">🕒 Horaires</h3>
          
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-navy mb-2">
                  Heure d'ouverture
                </label>
                <input
                  type="time"
                  name="opening_time"
                  value={settings.opening_time}
                  onChange={handleChange}
                  className="input-field"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-navy mb-2">
                  Heure de fermeture
                </label>
                <input
                  type="time"
                  name="closing_time"
                  value={settings.closing_time}
                  onChange={handleChange}
                  className="input-field"
                />
              </div>
            </div>

            {/* Toggle ouverture manuelle */}
            <div className="bg-cream rounded-lg p-4">
              <label className="block text-sm font-semibold text-navy mb-3">
                🎛️ Statut d'ouverture manuel (override)
              </label>
              <div className="flex space-x-3">
                <button
                  type="button"
                  onClick={() => handleChange({ target: { name: 'is_open_override', value: '' } })}
                  className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-all ${
                    settings.is_open_override === '' || !settings.is_open_override
                      ? 'bg-navy text-white shadow-md'
                      : 'bg-white text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  ⚙️ Automatique
                </button>
                <button
                  type="button"
                  onClick={() => handleChange({ target: { name: 'is_open_override', value: 'open' } })}
                  className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-all ${
                    settings.is_open_override === 'open'
                      ? 'bg-green-500 text-white shadow-md'
                      : 'bg-white text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  ✅ Forcer Ouvert
                </button>
                <button
                  type="button"
                  onClick={() => handleChange({ target: { name: 'is_open_override', value: 'closed' } })}
                  className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-all ${
                    settings.is_open_override === 'closed'
                      ? 'bg-red-500 text-white shadow-md'
                      : 'bg-white text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  ❌ Forcer Fermé
                </button>
              </div>
              <p className="text-xs text-gray-600 mt-2">
                {settings.is_open_override === 'open' && '🟢 Le restaurant sera affiché comme OUVERT en permanence'}
                {settings.is_open_override === 'closed' && '🔴 Le restaurant sera affiché comme FERMÉ en permanence'}
                {(!settings.is_open_override || settings.is_open_override === '') && 
                  '⚪ Le statut sera calculé automatiquement selon les horaires'}
              </p>
            </div>
          </div>
        </div>

        {/* Livraison */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <h3 className="text-xl font-bold text-navy mb-4">🚚 Livraison & Commandes</h3>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-navy mb-2">
                Devise
              </label>
              <select
                name="currency"
                value={settings.currency || 'DH'}
                onChange={handleChange}
                className="input-field"
              >
                <option value="DH">Dirham marocain (DH)</option>
                <option value="FCFA">Franc CFA (FCFA)</option>
                <option value="€">Euro (€)</option>
                <option value="$">Dollar ($)</option>
              </select>
              <p className="text-xs text-gray-500 mt-1">
                Cette devise sera affichée sur tout le site
              </p>
            </div>

            <div>
              <label className="block text-sm font-semibold text-navy mb-2">
                Informations de livraison
              </label>
              <textarea
                name="delivery_info"
                value={settings.delivery_info}
                onChange={handleChange}
                className="input-field"
                rows="2"
                placeholder="Livraison disponible dans un rayon de 5 km"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-navy mb-2">
                Commande minimum (centimes)
              </label>
              <input
                type="number"
                name="min_order_cents"
                value={settings.min_order_cents}
                onChange={handleChange}
                className="input-field"
                placeholder="5000"
              />
              <p className="text-xs text-gray-500 mt-1">
                {settings.min_order_cents 
                  ? `${(settings.min_order_cents / 100).toFixed(2)} ${settings.currency || 'DH'}` 
                  : `Exemple : 5000 = 50,00 ${settings.currency || 'DH'}`}
              </p>
            </div>
          </div>
        </div>

        {/* Bouton enregistrer */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {saving ? 'Enregistrement...' : '💾 Enregistrer les modifications'}
          </button>
        </div>
      </form>

      {/* Info */}
      <div className="mt-6 bg-cream rounded-lg p-4 text-sm text-gray-700">
        <p className="font-semibold mb-2">💡 Ces paramètres sont affichés sur :</p>
        <ul className="space-y-1 text-xs">
          <li>• La page d'accueil publique</li>
          <li>• La page de contact</li>
          <li>• Les messages WhatsApp automatiques</li>
        </ul>
      </div>
    </div>
  );
};

export default Settings;
