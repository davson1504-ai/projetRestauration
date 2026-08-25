import React, { useEffect, useState } from 'react';
import { dishesAPI, adminDishesAPI } from '../../services/api';
import { formatPrice } from '../../utils/format';

const Dishes = () => {
  const [dishes, setDishes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingDish, setEditingDish] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    priceCents: '',
    category: '',
    image: null,
    sendNotification: false
  });
  const [imagePreview, setImagePreview] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [notifying, setNotifying] = useState(null); // ID du plat en cours de notification

  // Catégories prédéfinies
  const categories = [
    'Entrées',
    'Soupes',
    'Plats principaux',
    'Salades',
    'Desserts',
    'Boissons',
    'Autre'
  ];

  useEffect(() => {
    fetchDishes();
  }, []);

  const fetchDishes = async () => {
    try {
      const response = await dishesAPI.getAll();
      setDishes(response.data);
    } catch (err) {
      console.error('Erreur:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (dish = null) => {
    if (dish) {
      setEditingDish(dish);
      setFormData({
        name: dish.name,
        description: dish.description || '',
        priceCents: dish.price_cents,
        category: dish.category || '',
        image: null,
        sendNotification: false
      });
      // Prévisualiser l'image existante
      setImagePreview(dish.image_path || null);
    } else {
      setEditingDish(null);
      setFormData({
        name: '',
        description: '',
        priceCents: '',
        category: '',
        image: null,
        sendNotification: false
      });
      setImagePreview(null);
    }
    setError('');
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingDish(null);
    setImagePreview(null);
    setError('');
  };

  const handleChange = (e) => {
    const { name, value, files, type, checked } = e.target;
    if (name === 'image') {
      const file = files[0];
      setFormData({ ...formData, image: file });
      
      // Créer une prévisualisation
      if (file) {
        const reader = new FileReader();
        reader.onloadend = () => {
          setImagePreview(reader.result);
        };
        reader.readAsDataURL(file);
      } else {
        setImagePreview(editingDish?.image_path || null);
      }
    } else if (type === 'checkbox') {
      setFormData({ ...formData, [name]: checked });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const data = new FormData();
      data.append('name', formData.name);
      data.append('description', formData.description);
      data.append('priceCents', formData.priceCents);
      data.append('category', formData.category);
      
      // Ajouter sendNotification seulement pour la création
      if (!editingDish) {
        data.append('sendNotification', formData.sendNotification);
      }
      
      if (formData.image) {
        data.append('image', formData.image);
      }

      if (editingDish) {
        await adminDishesAPI.update(editingDish.id, data);
      } else {
        const response = await adminDishesAPI.create(data);
        
        // Afficher un message si les notifications sont envoyées
        if (formData.sendNotification && response.data.notificationSent) {
          alert('✅ Plat créé ! Les notifications sont en cours d\'envoi aux clients.');
        }
      }

      await fetchDishes();
      handleCloseModal();
    } catch (err) {
      setError(err.response?.data?.error || 'Erreur lors de l\'enregistrement');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer ce plat ?')) return;

    try {
      await adminDishesAPI.delete(id);
      await fetchDishes();
    } catch (err) {
      alert('Erreur lors de la suppression');
    }
  };

  const handleToggleAvailability = async (dish) => {
    try {
      const data = new FormData();
      data.append('isAvailable', dish.is_available ? '0' : '1');
      await adminDishesAPI.update(dish.id, data);
      await fetchDishes();
    } catch (err) {
      alert('Erreur lors de la mise à jour');
    }
  };

  const handleNotifyClients = async (dishId) => {
    if (!confirm('Envoyer une notification à tous les clients pour ce plat ?')) return;

    setNotifying(dishId);
    try {
      const response = await adminDishesAPI.notifyClients(dishId);
      const results = response.data.results;
      
      const totalNotified = results.email.success + results.whatsapp.success;
      const message = `✅ Notification envoyée à ${totalNotified} client(s) !\n\n` +
        `📧 Emails: ${results.email.success} succès, ${results.email.failed} échecs\n` +
        `📱 WhatsApp: ${results.whatsapp.success} succès, ${results.whatsapp.failed} échecs`;
      
      alert(message);
    } catch (err) {
      alert('❌ Erreur lors de l\'envoi des notifications:\n' + (err.response?.data?.error || err.message));
    } finally {
      setNotifying(null);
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
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-navy">Gestion des Plats</h2>
        <button onClick={() => handleOpenModal()} className="btn-primary">
          ➕ Ajouter un plat
        </button>
      </div>

      {dishes.length === 0 ? (
        <div className="bg-white rounded-xl shadow-md p-12 text-center">
          <p className="text-gray-600 mb-4">Aucun plat pour le moment</p>
          <button onClick={() => handleOpenModal()} className="btn-primary">
            Créer le premier plat
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {dishes.map((dish) => (
            <div key={dish.id} className={`bg-white rounded-xl shadow-md overflow-hidden ${!dish.is_available ? 'opacity-60' : ''}`}>
              <div className="relative h-48 bg-gray-200">
                <img
                  src={dish.image_path || '/uploads/placeholder.jpg'}
                  alt={dish.name}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="300"%3E%3Crect fill="%23F4F1DE" width="400" height="300"/%3E%3Ctext fill="%23E07A5F" font-size="24" x="50%25" y="50%25" text-anchor="middle"%3E🍽️%3C/text%3E%3C/svg%3E';
                  }}
                />
                {!dish.is_available && (
                  <div className="absolute top-2 left-2 bg-red-500 text-white px-3 py-1 rounded-full text-xs font-semibold">
                    Indisponible
                  </div>
                )}
              </div>

              <div className="p-4">
                <div className="flex items-start justify-between mb-2">
                  <h3 className="font-bold text-navy text-lg">{dish.name}</h3>
                  <span className="text-terracotta font-bold">{formatPrice(dish.price_cents)}</span>
                </div>
                
                {dish.category && (
                  <span className="inline-block bg-olive/20 text-olive px-2 py-1 rounded text-xs mb-2">
                    {dish.category}
                  </span>
                )}

                <p className="text-sm text-gray-600 mb-3 line-clamp-2">{dish.description}</p>

                {dish.options && dish.options.length > 0 && (
                  <p className="text-xs text-gray-500 mb-3">
                    {dish.options.length} option(s)
                  </p>
                )}

                <div className="flex space-x-2">
                  <button
                    onClick={() => handleOpenModal(dish)}
                    className="flex-1 bg-navy text-white py-2 px-3 rounded-lg text-sm hover:bg-navy/90 transition-colors"
                  >
                    ✏️ Modifier
                  </button>
                  <button
                    onClick={() => handleToggleAvailability(dish)}
                    className={`flex-1 py-2 px-3 rounded-lg text-sm transition-colors ${
                      dish.is_available
                        ? 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                        : 'bg-green-500 text-white hover:bg-green-600'
                    }`}
                  >
                    {dish.is_available ? '👁️ Masquer' : '✅ Activer'}
                  </button>
                  <button
                    onClick={() => handleDelete(dish.id)}
                    className="bg-red-500 text-white py-2 px-3 rounded-lg text-sm hover:bg-red-600 transition-colors"
                  >
                    🗑️
                  </button>
                </div>

                {/* Bouton Notifier les clients */}
                <button
                  onClick={() => handleNotifyClients(dish.id)}
                  disabled={notifying === dish.id}
                  className="w-full mt-2 bg-gradient-to-r from-spice to-terracotta text-white py-2 px-3 rounded-lg text-sm hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
                >
                  {notifying === dish.id ? (
                    <>
                      <span className="inline-block animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></span>
                      <span>Envoi en cours...</span>
                    </>
                  ) : (
                    <>
                      <span>📢</span>
                      <span>Notifier les clients</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6">
            <h2 className="text-2xl font-bold text-navy mb-6">
              {editingDish ? 'Modifier le plat' : 'Nouveau plat'}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="bg-red-50 border-2 border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                  {error}
                </div>
              )}

              <div>
                <label className="block text-sm font-semibold text-navy mb-2">Nom *</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className="input-field"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-navy mb-2">Description</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  className="input-field"
                  rows="3"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-navy mb-2">Prix (centimes) *</label>
                  <input
                    type="number"
                    name="priceCents"
                    value={formData.priceCents}
                    onChange={handleChange}
                    className="input-field"
                    placeholder="3500 (= 35,00 DH)"
                    required
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    {formData.priceCents ? `${(formData.priceCents / 100).toFixed(2)} DH` : ''}
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-navy mb-2">Catégorie</label>
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    className="input-field"
                  >
                    <option value="">-- Sélectionner une catégorie --</option>
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-navy mb-2">Image</label>
                <input
                  type="file"
                  name="image"
                  accept="image/*"
                  onChange={handleChange}
                  className="input-field"
                />
                <p className="text-xs text-gray-500 mt-1">JPG, PNG, GIF ou WebP (max 5MB)</p>
                
                {/* Prévisualisation de l'image */}
                {imagePreview && (
                  <div className="mt-3">
                    <p className="text-xs font-semibold text-navy mb-2">Aperçu :</p>
                    <img
                      src={imagePreview}
                      alt="Aperçu"
                      className="w-full h-48 object-cover rounded-lg border-2 border-gray-200"
                      onError={(e) => {
                        e.target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="300"%3E%3Crect fill="%23F4F1DE" width="400" height="300"/%3E%3Ctext fill="%23E07A5F" font-size="24" x="50%25" y="50%25" text-anchor="middle"%3E🍽️%3C/text%3E%3C/svg%3E';
                      }}
                    />
                  </div>
                )}
              </div>

              {/* Toggle notification (seulement pour nouveau plat) */}
              {!editingDish && (
                <div className="bg-gradient-to-r from-spice/10 to-terracotta/10 border-2 border-spice/30 rounded-lg p-4">
                  <div className="flex items-start space-x-3">
                    <input
                      type="checkbox"
                      id="sendNotification"
                      name="sendNotification"
                      checked={formData.sendNotification}
                      onChange={handleChange}
                      className="mt-1 h-5 w-5 text-terracotta focus:ring-terracotta border-gray-300 rounded"
                    />
                    <div className="flex-1">
                      <label htmlFor="sendNotification" className="font-semibold text-navy cursor-pointer block">
                        📢 Informer les clients par E-mail et WhatsApp
                      </label>
                      <p className="text-xs text-gray-600 mt-1">
                        Envoyer une notification automatique à tous les clients inscrits pour leur annoncer ce nouveau plat.
                        L'envoi se fait en arrière-plan après la création.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex space-x-3 pt-4">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="flex-1 btn-outline"
                  disabled={submitting}
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="flex-1 btn-primary disabled:opacity-50"
                  disabled={submitting}
                >
                  {submitting ? 'Enregistrement...' : (editingDish ? 'Modifier' : 'Créer')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dishes;
