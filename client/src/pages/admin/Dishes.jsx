import { useEffect, useState } from 'react';
import { adminDishesAPI, dishesAPI } from '../../services/api';
import { formatPrice } from '../../utils/format';

const Dishes = () => {
  const [dishes, setDishes] = useState([]);
  const [filteredDishes, setFilteredDishes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Tous');
  
  const [showModal, setShowModal] = useState(false);
  const [editingDish, setEditingDish] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    priceCents: '',
    category: '',
    isAvailable: true,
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
        isAvailable: dish.is_available !== false,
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
        isAvailable: true,
        image: null,
        options: [],
        sendNotification: false
      });
      setImagePreview(null);
    }
    setShowModal(true);
    setErrorMessage('');
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingDish(null);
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
      formDataToSend.append('isAvailable', formData.isAvailable);
      formDataToSend.append('sendNotification', formData.sendNotification);
      formDataToSend.append('options', JSON.stringify(formData.options));

      if (formData.image) {
        formDataToSend.append('image', formData.image);
      }

      if (editingDish) {
        await adminDishesAPI.update(editingDish.id, formDataToSend);
        setSuccessMessage('Plat modifié avec succès');
      } else {
        await adminDishesAPI.create(formDataToSend);
        setSuccessMessage('Plat créé avec succès');
      }

      setTimeout(() => {
        setSuccessMessage('');
        handleCloseModal();
        fetchDishes();
      }, 1500);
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
        await adminDishesAPI.delete(dishId);
        setSuccessMessage('Plat supprimé avec succès');
        setTimeout(() => setSuccessMessage(''), 2000);
        fetchDishes();
      } catch {
        setErrorMessage('Erreur lors de la suppression');
      }
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-[#E76F51] border-t-transparent mb-4"></div>
          <p className="text-gray-600">Chargement des plats...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading font-bold text-3xl text-[#091d2e]">Gestion des Plats</h1>
          <p className="text-gray-600 text-sm mt-1">{filteredDishes.length} plat(s) trouvé(s)</p>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="bg-[#E76F51] hover:bg-[#D65D3F] text-white font-medium px-6 py-3 rounded-lg flex items-center gap-2 shadow-md transition-all"
        >
          <span className="material-symbols-outlined">add</span>
          Nouveau Plat
        </button>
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

      {/* Controls */}
      <div className="flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
        {/* Search */}
        <div className="flex-1 min-w-0 relative">
          <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">search</span>
          <input
            type="text"
            placeholder="Rechercher un plat..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-white border border-gray-200 rounded-lg focus:border-[#E76F51] focus:outline-none focus:ring-2 focus:ring-[#E76F51]/20"
          />
        </div>

        {/* Category Filter */}
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="px-4 py-3 bg-white border border-gray-200 rounded-lg focus:border-[#E76F51] focus:outline-none focus:ring-2 focus:ring-[#E76F51]/20"
        >
          {categories.map(cat => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>

        {/* View Toggle */}
        <div className="flex gap-1 bg-gray-100 rounded-lg p-1">
          <button
            onClick={() => setViewMode('grid')}
            className={`p-2 rounded-md transition-colors ${viewMode === 'grid' ? 'bg-white text-[#E76F51] shadow-sm' : 'text-gray-600 hover:text-gray-900'}`}
          >
            <span className="material-symbols-outlined">grid_view</span>
          </button>
          <button
            onClick={() => setViewMode('list')}
            className={`p-2 rounded-md transition-colors ${viewMode === 'list' ? 'bg-white text-[#E76F51] shadow-sm' : 'text-gray-600 hover:text-gray-900'}`}
          >
            <span className="material-symbols-outlined">view_list</span>
          </button>
        </div>
      </div>

      {/* Dishes Display */}
      {filteredDishes.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-xl border border-gray-100">
          <span className="material-symbols-outlined text-5xl text-gray-300 mb-4">restaurant_menu</span>
          <p className="text-gray-900 font-semibold text-lg">Aucun plat trouvé</p>
          <p className="text-gray-500 text-sm mt-1">Créez votre premier plat pour commencer</p>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredDishes.map(dish => (
            <div key={dish.id} className="bg-white rounded-xl border border-gray-100 overflow-hidden hover:shadow-lg transition-all group">
              <div className="aspect-video bg-gray-100 overflow-hidden relative">
                {dish.image_path ? (
                  <img src={dish.image_path} alt={dish.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <span className="material-symbols-outlined text-4xl text-gray-300">image_not_supported</span>
                  </div>
                )}
                {!dish.is_available && (
                  <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                    <span className="bg-white text-gray-900 px-3 py-1 rounded-full text-sm font-medium">Indisponible</span>
                  </div>
                )}
              </div>

              <div className="p-4 space-y-3">
                <div>
                  <h3 className="font-semibold text-lg text-[#091d2e]">{dish.name}</h3>
                  <p className="text-sm text-gray-600 line-clamp-2">{dish.description}</p>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-xl font-bold text-[#E76F51]">{formatPrice(dish.price_cents)}</span>
                  {dish.category && (
                    <span className="bg-gray-100 text-gray-700 text-xs px-3 py-1 rounded-full font-medium">
                      {dish.category}
                    </span>
                  )}
                </div>

                <div className="flex gap-2 pt-2 border-t border-gray-100">
                  <button
                    onClick={() => handleOpenModal(dish)}
                    className="flex-1 bg-gray-50 hover:bg-gray-100 text-[#E76F51] py-2 rounded-lg font-medium transition-colors flex items-center justify-center gap-1"
                  >
                    <span className="material-symbols-outlined text-sm">edit</span>
                    Modifier
                  </button>
                  <button
                    onClick={() => handleDeleteDish(dish.id)}
                    className="flex-1 bg-red-50 hover:bg-red-100 text-red-600 py-2 rounded-lg font-medium transition-colors flex items-center justify-center gap-1"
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
        <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left py-4 px-6 font-semibold text-gray-600 text-xs uppercase">Plat</th>
                <th className="text-left py-4 px-6 font-semibold text-gray-600 text-xs uppercase">Prix</th>
                <th className="text-left py-4 px-6 font-semibold text-gray-600 text-xs uppercase">Catégorie</th>
                <th className="text-left py-4 px-6 font-semibold text-gray-600 text-xs uppercase">Statut</th>
                <th className="text-center py-4 px-6 font-semibold text-gray-600 text-xs uppercase">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredDishes.map(dish => (
                <tr key={dish.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                  <td className="py-4 px-6">
                    <div className="flex gap-3 items-center">
                      {dish.image_path && (
                        <img src={dish.image_path} alt={dish.name} className="w-12 h-12 rounded-lg object-cover" />
                      )}
                      <div>
                        <p className="font-semibold text-[#091d2e]">{dish.name}</p>
                        <p className="text-xs text-gray-500 line-clamp-1">{dish.description}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-6 font-semibold text-[#091d2e]">{formatPrice(dish.price_cents)}</td>
                  <td className="py-4 px-6 text-gray-600">{dish.category || '-'}</td>
                  <td className="py-4 px-6">
                    <span className={`text-xs px-3 py-1 rounded-full font-semibold ${
                      dish.is_available
                        ? 'bg-green-50 text-green-700'
                        : 'bg-gray-100 text-gray-600'
                    }`}>
                      {dish.is_available ? 'Disponible' : 'Indisponible'}
                    </span>
                  </td>
                  <td className="py-4 px-6">
                    <div className="flex gap-2 justify-center">
                      <button
                        onClick={() => handleOpenModal(dish)}
                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors text-[#E76F51]"
                      >
                        <span className="material-symbols-outlined">edit</span>
                      </button>
                      <button
                        onClick={() => handleDeleteDish(dish.id)}
                        className="p-2 hover:bg-red-50 rounded-lg transition-colors text-red-600"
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

      {/* Modal */}
      {showModal && (
        <DishModal
          dish={editingDish}
          formData={formData}
          setFormData={setFormData}
          imagePreview={imagePreview}
          setImagePreview={setImagePreview}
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

// Modal Component
const DishModal = ({
  dish,
  formData,
  setFormData,
  imagePreview,
  setImagePreview,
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
  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape') handleCloseModal();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleCloseModal]);

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 sticky top-0 bg-white z-10">
          <h2 className="font-heading font-bold text-2xl text-[#091d2e]">
            {dish ? 'Modifier le Plat' : 'Ajouter un Nouveau Plat'}
          </h2>
          <button
            onClick={handleCloseModal}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-xl flex items-center gap-2">
              <span className="material-symbols-outlined">error</span>
              <span>{error}</span>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Left: Image */}
            <div className="space-y-4">
              <label className="block font-semibold text-[#091d2e]">Photo du Plat</label>
              <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center relative hover:border-[#E76F51] transition-colors cursor-pointer">
                {imagePreview ? (
                  <div className="space-y-2">
                    <img src={imagePreview} alt="preview" className="w-full h-48 object-cover rounded-lg" />
                    <button
                      type="button"
                      onClick={() => {
                        setFormData({ ...formData, image: null });
                        setImagePreview(null);
                      }}
                      className="text-red-600 text-sm font-medium hover:underline"
                    >
                      Supprimer
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <span className="material-symbols-outlined text-5xl text-gray-300 block">cloud_upload</span>
                    <p className="text-sm text-gray-600">
                      Glissez-déposez une image ici ou
                    </p>
                    <label className="text-[#E76F51] text-sm font-medium cursor-pointer hover:underline">
                      parcourez
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageChange}
                        className="hidden"
                      />
                    </label>
                    <p className="text-xs text-gray-500">JPG, PNG (Max 5MB)</p>
                  </div>
                )}
              </div>
            </div>

            {/* Right: Info */}
            <div className="space-y-4">
              <div>
                <label className="block font-semibold text-[#091d2e] text-sm mb-2">Nom du Plat *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Ex: Couscous Royal"
                  required
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:border-[#E76F51] focus:outline-none focus:ring-2 focus:ring-[#E76F51]/20"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#091d2e] text-sm mb-2">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Décrivez les ingrédients et la préparation..."
                  rows={3}
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:border-[#E76F51] focus:outline-none focus:ring-2 focus:ring-[#E76F51]/20 resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-[#091d2e] text-sm mb-2">Prix (DH) *</label>
                  <input
                    type="number"
                    value={formData.priceCents}
                    onChange={(e) => setFormData({ ...formData, priceCents: e.target.value })}
                    placeholder="120"
                    required
                    className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:border-[#E76F51] focus:outline-none focus:ring-2 focus:ring-[#E76F51]/20"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-[#091d2e] text-sm mb-2">Catégorie *</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    required
                    className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:border-[#E76F51] focus:outline-none focus:ring-2 focus:ring-[#E76F51]/20"
                  >
                    <option value="">Sélectionner...</option>
                    {categories.filter(c => c !== 'Tous').map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <label className="font-semibold text-[#091d2e]">Statut: Disponible</label>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.isAvailable}
                    onChange={(e) => setFormData({ ...formData, isAvailable: e.target.checked })}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-[#E76F51]/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#3DA477]"></div>
                </label>
              </div>
            </div>
          </div>

          {/* Options */}
          <div className="border-t border-gray-200 pt-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-[#091d2e]">Options Supplémentaires</h3>
              <button
                type="button"
                onClick={handleAddOption}
                className="text-[#E76F51] text-sm font-medium flex items-center gap-1 hover:underline"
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
                    placeholder="Nom (ex: Légumes supp.)"
                    className="flex-1 px-4 py-3 border border-gray-200 rounded-lg focus:border-[#E76F51] focus:outline-none focus:ring-2 focus:ring-[#E76F51]/20"
                  />
                  <input
                    type="number"
                    value={option.price_cents}
                    onChange={(e) => handleOptionChange(option.id, 'price_cents', parseInt(e.target.value) || 0)}
                    placeholder="Prix (DH)"
                    className="w-28 px-4 py-3 border border-gray-200 rounded-lg focus:border-[#E76F51] focus:outline-none focus:ring-2 focus:ring-[#E76F51]/20"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveOption(option.id)}
                    className="p-3 hover:bg-red-50 rounded-lg transition-colors text-red-600"
                  >
                    <span className="material-symbols-outlined">delete</span>
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Buttons */}
          <div className="flex gap-3 pt-6 border-t border-gray-200">
            <button
              type="button"
              onClick={handleCloseModal}
              className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 px-6 py-3 bg-[#E76F51] hover:bg-[#D65D3F] text-white rounded-lg font-medium disabled:opacity-50 transition-all flex items-center justify-center gap-2"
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
