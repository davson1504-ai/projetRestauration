import React, { useEffect, useState } from 'react';
import { dishesAPI, adminDishesAPI } from '../../services/api';
import { formatPrice } from '../../utils/format';

const Dishes = () => {
  const [dishes, setDishes] = useState([]);
  const [filteredDishes, setFilteredDishes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Tous');
  
  // Modal states
  const [showModal, setShowModal] = useState(false);
  const [editingDish, setEditingDish] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  
  // Form data
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    priceCents: '',
    category: '',
    is_available: true,
    image: null,
    options: [],
    sendNotification: false
  });

  const categories = [
    'Tous',
    'Plats Chauds',
    'Snacks',
    'Protéines',
    'Boissons',
    'Desserts',
    'Entrées'
  ];

  useEffect(() => {
    fetchDishes();
  }, []);

  useEffect(() => {
    filterDishes();
  }, [dishes, searchQuery, selectedCategory]);

  const fetchDishes = async () => {
    try {
      setLoading(true);
      const response = await dishesAPI.getAll();
      setDishes(response.data || []);
    } catch (error) {
      console.error('Erreur:', error);
      setErrorMessage('Erreur lors du chargement des plats');
    } finally {
      setLoading(false);
    }
  };

  const filterDishes = () => {
    let filtered = dishes.filter(dish => {
      const matchSearch = dish.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         dish.description?.toLowerCase().includes(searchQuery.toLowerCase());
      const matchCategory = selectedCategory === 'Tous' || dish.category === selectedCategory;
      return matchSearch && matchCategory;
    });
    setFilteredDishes(filtered);
  };

  const handleOpenModal = (dish = null) => {
    if (dish) {
      setEditingDish(dish);
      setFormData({
        name: dish.name || '',
        description: dish.description || '',
        priceCents: (dish.price_cents || 0).toString(),
        category: dish.category || '',
        is_available: dish.is_available !== false,
        image: null,
        options: dish.options || [],
        sendNotification: false
      });
      setImagePreview(dish.image_path || null);
    } else {
      setEditingDish(null);
      setFormData({
        name: '',
        description: '',
        priceCents: '',
        category: '',
        is_available: true,
        image: null,
        options: [],
        sendNotification: false
      });
      setImagePreview(null);
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingDish(null);
    setFormData({
      name: '',
      description: '',
      priceCents: '',
      category: '',
      is_available: true,
      image: null,
      options: [],
      sendNotification: false
    });
    setImagePreview(null);
    setErrorMessage('');
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setFormData({ ...formData, image: file });
      const reader = new FileReader();
      reader.onloadend = () => setImagePreview(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleAddOption = () => {
    setFormData({
      ...formData,
      options: [...formData.options, { id: Date.now(), name: '', price_cents: 0 }]
    });
  };

  const handleRemoveOption = (optionId) => {
    setFormData({
      ...formData,
      options: formData.options.filter(opt => opt.id !== optionId)
    });
  };

  const handleOptionChange = (optionId, field, value) => {
    setFormData({
      ...formData,
      options: formData.options.map(opt =>
        opt.id === optionId ? { ...opt, [field]: value } : opt
      )
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMessage('');

    try {
      const formDataToSend = new FormData();
      formDataToSend.append('name', formData.name);
      formDataToSend.append('description', formData.description);
      formDataToSend.append('priceCents', formData.priceCents);
      formDataToSend.append('category', formData.category);
      formDataToSend.append('isAvailable', formData.is_available);
      formDataToSend.append('sendNotification', formData.sendNotification);

      if (formData.image) {
        formDataToSend.append('image', formData.image);
      }

      if (editingDish) {
        await adminDishesAPI.updateDish(editingDish.id, formDataToSend);
        setSuccessMessage('Plat modifié avec succès');
      } else {
        await adminDishesAPI.createDish(formDataToSend);
        setSuccessMessage('Plat créé avec succès');
      }

      setTimeout(() => {
        handleCloseModal();
        fetchDishes();
      }, 1000);
    } catch (error) {
      console.error('Erreur:', error);
      setErrorMessage(error.response?.data?.error || 'Erreur lors de l\'enregistrement');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteDish = async (dishId) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer ce plat ?')) {
      try {
        await adminDishesAPI.deleteDish(dishId);
        setSuccessMessage('Plat supprimé avec succès');
        fetchDishes();
      } catch (error) {
        setErrorMessage('Erreur lors de la suppression');
      }
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent mb-4"></div>
          <p className="text-on-surface-variant">Chargement des plats...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display font-bold text-3xl text-on-surface">Gestion des Plats</h1>
          <p className="text-on-surface-variant text-sm mt-1">{filteredDishes.length} plat(s) trouvé(s)</p>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="bg-primary hover:opacity-90 text-on-primary font-label-md px-6 py-3 rounded-full flex items-center gap-2 shadow-lg transition-all"
        >
          <span className="material-symbols-outlined">add</span>
          Nouveau Plat
        </button>
      </div>

      {/* Messages */}
      {successMessage && (
        <div className="bg-tertiary-container text-on-tertiary-container px-4 py-3 rounded-xl flex items-center gap-2">
          <span className="material-symbols-outlined">check_circle</span>
          <span>{successMessage}</span>
        </div>
      )}
      {errorMessage && (
        <div className="bg-error-container text-on-error-container px-4 py-3 rounded-xl flex items-center gap-2">
          <span className="material-symbols-outlined">error</span>
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Contrôles */}
      <div className="flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
        {/* Recherche */}
        <div className="flex-1 min-w-0">
          <div className="relative">
            <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-outline">search</span>
            <input
              type="text"
              placeholder="Rechercher un plat..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-surface border border-outline-variant rounded-full focus:border-primary focus:outline-none"
            />
          </div>
        </div>

        {/* Filtre Catégorie */}
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="px-4 py-3 bg-surface border border-outline-variant rounded-full focus:border-primary focus:outline-none"
        >
          {categories.map(cat => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>

        {/* Toggle Vue */}
        <div className="flex gap-2 bg-surface-container rounded-full p-1">
          <button
            onClick={() => setViewMode('grid')}
            className={`p-2 rounded-full transition-colors ${viewMode === 'grid' ? 'bg-primary text-on-primary' : 'text-on-surface-variant'}`}
          >
            <span className="material-symbols-outlined">grid_3x3</span>
          </button>
          <button
            onClick={() => setViewMode('list')}
            className={`p-2 rounded-full transition-colors ${viewMode === 'list' ? 'bg-primary text-on-primary' : 'text-on-surface-variant'}`}
          >
            <span className="material-symbols-outlined">list</span>
          </button>
        </div>
      </div>

      {/* Affichage des plats */}
      {filteredDishes.length === 0 ? (
        <div className="text-center py-16 bg-surface-container-lowest rounded-2xl">
          <span className="material-symbols-outlined text-4xl text-outline mb-4">restaurant_menu</span>
          <p className="text-on-surface font-semibold text-lg">Aucun plat trouvé</p>
          <p className="text-on-surface-variant text-sm">Créez votre premier plat pour commencer</p>
        </div>
      ) : viewMode === 'grid' ? (
        // Vue Grille
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredDishes.map(dish => (
            <div key={dish.id} className="bg-white rounded-2xl shadow-sm border border-outline-variant/20 overflow-hidden hover:shadow-md transition-shadow">
              {/* Image */}
              <div className="aspect-video bg-surface-container overflow-hidden">
                {dish.image_path ? (
                  <img src={dish.image_path} alt={dish.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <span className="material-symbols-outlined text-3xl text-outline">image_not_supported</span>
                  </div>
                )}
              </div>

              {/* Contenu */}
              <div className="p-4 space-y-3">
                <div>
                  <h3 className="font-semibold text-on-surface">{dish.name}</h3>
                  <p className="text-sm text-on-surface-variant line-clamp-2">{dish.description}</p>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-lg font-bold text-primary">{formatPrice(dish.price_cents)}</span>
                  {dish.category && (
                    <span className="bg-primary-container text-on-primary-container text-xs px-2 py-1 rounded-full">
                      {dish.category}
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={dish.is_available}
                      readOnly
                      className="w-4 h-4"
                    />
                    <span className="text-sm text-on-surface-variant">
                      {dish.is_available ? 'Disponible' : 'Indisponible'}
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-2 pt-2">
                  <button
                    onClick={() => handleOpenModal(dish)}
                    className="flex-1 bg-surface-container hover:bg-surface-container-highest text-primary py-2 rounded-lg font-medium transition-colors flex items-center justify-center gap-1"
                  >
                    <span className="material-symbols-outlined text-sm">edit</span>
                    Modifier
                  </button>
                  <button
                    onClick={() => handleDeleteDish(dish.id)}
                    className="flex-1 bg-error-container hover:bg-error/10 text-error py-2 rounded-lg font-medium transition-colors flex items-center justify-center gap-1"
                  >
                    <span className="material-symbols-outlined text-sm">delete</span>
                    Supprimer
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        // Vue Liste
        <div className="bg-white rounded-2xl shadow-sm border border-outline-variant/20 overflow-hidden">
          <table className="w-full">
            <thead className="bg-surface-container-lowest border-b border-outline-variant/20">
              <tr>
                <th className="text-left py-4 px-6 font-semibold text-on-surface-variant text-sm">Plat</th>
                <th className="text-left py-4 px-6 font-semibold text-on-surface-variant text-sm">Prix</th>
                <th className="text-left py-4 px-6 font-semibold text-on-surface-variant text-sm">Catégorie</th>
                <th className="text-left py-4 px-6 font-semibold text-on-surface-variant text-sm">Statut</th>
                <th className="text-center py-4 px-6 font-semibold text-on-surface-variant text-sm">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredDishes.map(dish => (
                <tr key={dish.id} className="border-b border-outline-variant/10 hover:bg-surface-container-lowest transition-colors">
                  <td className="py-4 px-6">
                    <div className="flex gap-3 items-center">
                      {dish.image_path && (
                        <img src={dish.image_path} alt={dish.name} className="w-10 h-10 rounded-lg object-cover" />
                      )}
                      <div>
                        <p className="font-semibold text-on-surface">{dish.name}</p>
                        <p className="text-xs text-on-surface-variant line-clamp-1">{dish.description}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-6 font-semibold text-on-surface">{formatPrice(dish.price_cents)}</td>
                  <td className="py-4 px-6 text-on-surface-variant">{dish.category || '-'}</td>
                  <td className="py-4 px-6">
                    <span className={`text-xs px-2 py-1 rounded-full font-semibold ${
                      dish.is_available
                        ? 'bg-tertiary-container text-on-tertiary-container'
                        : 'bg-surface-container text-on-surface-variant'
                    }`}>
                      {dish.is_available ? 'Disponible' : 'Indisponible'}
                    </span>
                  </td>
                  <td className="py-4 px-6">
                    <div className="flex gap-2 justify-center">
                      <button
                        onClick={() => handleOpenModal(dish)}
                        className="p-2 hover:bg-surface-container rounded-lg transition-colors text-primary"
                      >
                        <span className="material-symbols-outlined">edit</span>
                      </button>
                      <button
                        onClick={() => handleDeleteDish(dish.id)}
                        className="p-2 hover:bg-error-container rounded-lg transition-colors text-error"
                      >
                        <span className="material-symbols-outlined">delete</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal Créer/Modifier */}
      {showModal && (
        <DishModal
          dish={editingDish}
          formData={formData}
          setFormData={setFormData}
          imagePreview={imagePreview}
          handleImageChange={handleImageChange}
          handleAddOption={handleAddOption}
          handleRemoveOption={handleRemoveOption}
          handleOptionChange={handleOptionChange}
          handleSubmit={handleSubmit}
          handleCloseModal={handleCloseModal}
          submitting={submitting}
          categories={categories}
          error={errorMessage}
        />
      )}
    </div>
  );
};

// Composant Modal séparé
const DishModal = ({
  dish,
  formData,
  setFormData,
  imagePreview,
  handleImageChange,
  handleAddOption,
  handleRemoveOption,
  handleOptionChange,
  handleSubmit,
  handleCloseModal,
  submitting,
  categories,
  error
}) => {
  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-outline-variant/20 sticky top-0 bg-white">
          <h2 className="font-display font-bold text-2xl text-on-surface">
            {dish ? 'Modifier le Plat' : 'Ajouter un Nouveau Plat'}
          </h2>
          <button
            onClick={handleCloseModal}
            className="p-1 hover:bg-surface-container rounded-lg transition-colors"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        {/* Contenu */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {error && (
            <div className="bg-error-container text-on-error-container px-4 py-3 rounded-xl flex items-center gap-2">
              <span className="material-symbols-outlined">error</span>
              <span>{error}</span>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Colonne Gauche - Image */}
            <div className="space-y-4">
              <label className="block font-semibold text-on-surface">Photo du Plat</label>
              <div className="border-2 border-dashed border-outline-variant rounded-2xl p-8 text-center relative">
                {imagePreview ? (
                  <div className="space-y-2">
                    <img src={imagePreview} alt="preview" className="w-full h-40 object-cover rounded-lg" />
                    <button
                      type="button"
                      onClick={() => {
                        setFormData({ ...formData, image: null });
                        setImagePreview(null);
                      }}
                      className="text-error text-sm font-medium hover:underline"
                    >
                      Supprimer
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <span className="material-symbols-outlined text-4xl text-outline block">cloud_upload</span>
                    <p className="text-sm text-on-surface-variant">
                      Glissez-déposez une image ici ou
                    </p>
                    <label className="text-primary text-sm font-medium cursor-pointer hover:underline">
                      parcourez
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageChange}
                        className="hidden"
                      />
                    </label>
                    <p className="text-xs text-on-surface-variant">JPG, PNG (Max 5MB)</p>
                  </div>
                )}
              </div>
            </div>

            {/* Colonne Droite - Infos */}
            <div className="space-y-4">
              <div>
                <label className="block font-semibold text-on-surface text-sm mb-2">Nom du Plat *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Ex: Couscous Royal"
                  required
                  className="w-full px-4 py-3 border border-outline-variant rounded-xl focus:border-primary focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-on-surface text-sm mb-2">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Décrivez les ingrédients et la préparation..."
                  rows={3}
                  className="w-full px-4 py-3 border border-outline-variant rounded-xl focus:border-primary focus:outline-none resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-on-surface text-sm mb-2">Prix (DH) *</label>
                  <input
                    type="number"
                    value={formData.priceCents}
                    onChange={(e) => setFormData({ ...formData, priceCents: e.target.value })}
                    placeholder="Ex: 120"
                    required
                    className="w-full px-4 py-3 border border-outline-variant rounded-xl focus:border-primary focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-on-surface text-sm mb-2">Catégorie *</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    required
                    className="w-full px-4 py-3 border border-outline-variant rounded-xl focus:border-primary focus:outline-none"
                  >
                    <option value="">Sélectionner...</option>
                    {categories.filter(c => c !== 'Tous').map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <label className="font-semibold text-on-surface">Status: Disponible</label>
                <input
                  type="checkbox"
                  checked={formData.is_available}
                  onChange={(e) => setFormData({ ...formData, is_available: e.target.checked })}
                  className="w-6 h-6 accent-tertiary"
                />
              </div>
            </div>
          </div>

          {/* Options */}
          <div className="border-t border-outline-variant/20 pt-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-on-surface">Options Supplémentaires</h3>
              <button
                type="button"
                onClick={handleAddOption}
                className="text-primary text-sm font-medium flex items-center gap-1 hover:underline"
              >
                <span className="material-symbols-outlined text-lg">add</span>
                Ajouter
              </button>
            </div>

            <div className="space-y-3">
              {formData.options.map(option => (
                <div key={option.id} className="flex gap-3">
                  <input
                    type="text"
                    value={option.name}
                    onChange={(e) => handleOptionChange(option.id, 'name', e.target.value)}
                    placeholder="Ex: Légumes supp."
                    className="flex-1 px-4 py-3 border border-outline-variant rounded-xl focus:border-primary focus:outline-none"
                  />
                  <input
                    type="number"
                    value={option.price_cents}
                    onChange={(e) => handleOptionChange(option.id, 'price_cents', parseInt(e.target.value) || 0)}
                    placeholder="Prix (DH)"
                    className="w-24 px-4 py-3 border border-outline-variant rounded-xl focus:border-primary focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveOption(option.id)}
                    className="p-3 hover:bg-error-container rounded-lg transition-colors text-error"
                  >
                    <span className="material-symbols-outlined">delete</span>
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Notification */}
          {!dish && (
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="notify"
                checked={formData.sendNotification}
                onChange={(e) => setFormData({ ...formData, sendNotification: e.target.checked })}
                className="w-4 h-4"
              />
              <label htmlFor="notify" className="text-sm text-on-surface">
                Envoyer une notification aux clients (Email + WhatsApp)
              </label>
            </div>
          )}

          {/* Boutons */}
          <div className="flex gap-3 pt-6 border-t border-outline-variant/20">
            <button
              type="button"
              onClick={handleCloseModal}
              className="flex-1 px-6 py-3 border border-outline-variant rounded-full hover:bg-surface-container transition-colors font-medium"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 px-6 py-3 bg-primary hover:opacity-90 text-on-primary rounded-full font-medium disabled:opacity-50 transition-all flex items-center justify-center gap-2"
            >
              {submitting ? (
                <>
                  <span className="animate-spin inline-block w-4 h-4 border-2 border-current border-t-transparent rounded-full"></span>
                  Enregistrement...
                </>
              ) : (
                <>
                  <span className="material-symbols-outlined">check</span>
                  {dish ? 'Modifier' : 'Créer'}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Dishes;
