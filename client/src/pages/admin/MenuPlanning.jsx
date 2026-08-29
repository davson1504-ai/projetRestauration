import { useState, useEffect } from 'react';
import { adminMenuAPI, dishesAPI } from '../../services/api';
import { formatPrice } from '../../utils/format';

const MenuPlanning = () => {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [menuDishes, setMenuDishes] = useState([]);
  const [availableDishes, setAvailableDishes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Tous');
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const categories = ['Tous', 'Entrées', 'Plats principaux', 'Desserts', 'Boissons'];

  useEffect(() => {
    fetchData();
  }, [selectedDate]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [menuRes, dishesRes] = await Promise.all([
        adminMenuAPI.getPlanning(selectedDate, selectedDate),
        dishesAPI.getAll()
      ]);

      setMenuDishes(Array.isArray(menuRes.data) ? menuRes.data : menuRes.data?.dishes || []);
      setAvailableDishes(dishesRes.data || []);
    } catch (error) {
      console.error('Erreur:', error);
      setErrorMessage('Erreur lors du chargement');
    } finally {
      setLoading(false);
    }
  };

  const handleAddToMenu = async (dishId) => {
    try {
      await adminMenuAPI.addToPlanning({ date: selectedDate, dishId });
      setSuccessMessage('Plat ajouté au menu');
      setTimeout(() => setSuccessMessage(''), 2000);
      fetchData();
    } catch (error) {
      setErrorMessage(error.response?.data?.error || 'Erreur lors de l\'ajout');
      setTimeout(() => setErrorMessage(''), 3000);
    }
  };

  const handleRemoveFromMenu = async (menuPlanningId) => {
    try {
      await adminMenuAPI.removeFromPlanning(menuPlanningId);
      setSuccessMessage('Plat retiré du menu');
      setTimeout(() => setSuccessMessage(''), 2000);
      fetchData();
    } catch {
      setErrorMessage('Erreur lors de la suppression');
      setTimeout(() => setErrorMessage(''), 3000);
    }
  };

  const handleTodayClick = () => {
    setSelectedDate(new Date().toISOString().split('T')[0]);
  };

  const filteredAvailableDishes = availableDishes.filter(dish => {
    const matchSearch = dish.name?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchCategory = selectedCategory === 'Tous' || dish.category === selectedCategory;
    const notInMenu = !menuDishes.some(md => md.dish_id === dish.id);
    return matchSearch && matchCategory && notInMenu;
  });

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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading font-bold text-3xl text-[#091d2e]">Planning Menu</h1>
          <p className="text-gray-600 text-sm mt-1">Organisez le menu du jour</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={handleTodayClick}
            className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium flex items-center gap-2"
          >
            <span className="material-symbols-outlined text-lg">today</span>
            Aujourd'hui
          </button>
        </div>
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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Menu du jour */}
        <div className="lg:col-span-2 space-y-6">
          {/* Date Selector */}
          <div className="bg-white rounded-xl border border-gray-100 p-6">
            <div className="flex items-center gap-4">
              <span className="material-symbols-outlined text-[#E76F51] text-2xl">calendar_today</span>
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-600 mb-2">Date du menu</label>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:border-[#E76F51] focus:outline-none focus:ring-2 focus:ring-[#E76F51]/20"
                />
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-600">Plats programmés</p>
                <p className="text-3xl font-bold text-[#E76F51]">{menuDishes.length}</p>
              </div>
            </div>
          </div>

          {/* Menu Items */}
          <div className="bg-white rounded-xl border border-gray-100 p-6">
            <h2 className="font-heading font-bold text-xl text-[#091d2e] mb-4">Menu du Jour</h2>

            {menuDishes.length === 0 ? (
              <div className="text-center py-12">
                <span className="material-symbols-outlined text-5xl text-gray-300 mb-2">restaurant</span>
                <p className="text-gray-600 font-medium">Aucun plat programmé</p>
                <p className="text-sm text-gray-500 mt-1">Ajoutez des plats depuis la liste disponible</p>
              </div>
            ) : (
              <div className="space-y-3">
                {menuDishes.map((item) => {
                  const dish = availableDishes.find(d => d.id === item.dish_id);
                  if (!dish) return null;

                  return (
                    <div key={item.id} className="flex gap-4 p-4 border border-gray-100 rounded-lg hover:shadow-md transition-all group">
                      {dish.image_path && (
                        <img src={dish.image_path} alt={dish.name} className="w-20 h-20 rounded-lg object-cover" />
                      )}
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-[#091d2e]">{dish.name}</h3>
                        <p className="text-sm text-gray-600 line-clamp-1">{dish.description}</p>
                        <div className="flex items-center gap-3 mt-2">
                          <span className="text-sm font-bold text-[#E76F51]">{formatPrice(dish.price_cents)}</span>
                          {dish.category && (
                            <span className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded-full">
                              {dish.category}
                            </span>
                          )}
                        </div>
                      </div>
                      <button
                        onClick={() => handleRemoveFromMenu(item.id)}
                        className="opacity-0 group-hover:opacity-100 p-2 hover:bg-red-50 rounded-lg transition-all text-red-600"
                        title="Retirer du menu"
                      >
                        <span className="material-symbols-outlined">close</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right: Available Dishes */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl border border-gray-100 p-6 sticky top-6">
            <h2 className="font-heading font-bold text-xl text-[#091d2e] mb-4">Plats Disponibles</h2>

            {/* Search */}
            <div className="mb-4">
              <div className="relative">
                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">search</span>
                <input
                  type="text"
                  placeholder="Rechercher..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:border-[#E76F51] focus:outline-none focus:ring-2 focus:ring-[#E76F51]/20 text-sm"
                />
              </div>
            </div>

            {/* Category Tabs */}
            <div className="flex gap-2 mb-4 flex-wrap">
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                    selectedCategory === cat
                      ? 'bg-[#E76F51] text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Dishes List */}
            <div className="space-y-2 max-h-[500px] overflow-y-auto">
              {filteredAvailableDishes.length === 0 ? (
                <p className="text-center text-gray-500 text-sm py-8">
                  Aucun plat disponible
                </p>
              ) : (
                filteredAvailableDishes.map(dish => (
                  <div key={dish.id} className="flex gap-3 p-3 border border-gray-100 rounded-lg hover:shadow-md transition-all group">
                    {dish.image_path && (
                      <img src={dish.image_path} alt={dish.name} className="w-12 h-12 rounded-lg object-cover" />
                    )}
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium text-sm text-[#091d2e] truncate">{dish.name}</h4>
                      <p className="text-xs text-gray-600">{formatPrice(dish.price_cents)}</p>
                      {dish.category && (
                        <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full inline-block mt-1">
                          {dish.category}
                        </span>
                      )}
                    </div>
                    <button
                      onClick={() => handleAddToMenu(dish.id)}
                      className="opacity-0 group-hover:opacity-100 p-1 hover:bg-green-50 rounded-lg transition-all text-green-600 self-center"
                      title="Ajouter au menu"
                    >
                      <span className="material-symbols-outlined">add</span>
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MenuPlanning;
