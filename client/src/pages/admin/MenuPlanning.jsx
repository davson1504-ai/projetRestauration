import React, { useEffect, useState } from 'react';
import { dishesAPI, adminMenuAPI } from '../../services/api';
import { formatPrice } from '../../utils/format';

const MenuPlanning = () => {
  const [dishes, setDishes] = useState([]);
  const [planning, setPlanning] = useState([]);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    fetchData();
  }, [selectedDate]);

  const fetchData = async () => {
    try {
      const [dishesRes, planningRes] = await Promise.all([
        dishesAPI.getAll(),
        adminMenuAPI.getPlanning(selectedDate, selectedDate)
      ]);
      
      setDishes(dishesRes.data.filter(d => d.is_available));
      setPlanning(planningRes.data);
    } catch (err) {
      console.error('Erreur:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddDish = async (dishId) => {
    try {
      await adminMenuAPI.addToPlanning({ dishId, date: selectedDate });
      await fetchData();
      setShowModal(false);
    } catch (err) {
      alert(err.response?.data?.error || 'Erreur lors de l\'ajout');
    }
  };

  const handleRemoveDish = async (planningId) => {
    if (!confirm('Retirer ce plat du menu de ce jour ?')) return;

    try {
      await adminMenuAPI.removeFromPlanning(planningId);
      await fetchData();
    } catch (err) {
      alert('Erreur lors de la suppression');
    }
  };

  const dishesInMenu = planning.map(p => p.dish_id);
  const availableDishes = dishes.filter(d => !dishesInMenu.includes(d.id));

  if (loading) {
    return (
      <div className="text-center py-16">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-terracotta border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-navy mb-4">Planning du Menu</h2>
        
        {/* Sélecteur de date */}
        <div className="flex items-center space-x-4">
          <label className="font-semibold text-navy">Date :</label>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="input-field max-w-xs"
          />
          <button
            onClick={() => setSelectedDate(new Date().toISOString().split('T')[0])}
            className="btn-outline"
          >
            Aujourd'hui
          </button>
        </div>
      </div>

      {/* Menu du jour sélectionné */}
      <div className="bg-white rounded-xl shadow-md p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-bold text-navy">
            Menu du {new Date(selectedDate).toLocaleDateString('fr-MA', { 
              weekday: 'long', 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric' 
            })}
          </h3>
          <button
            onClick={() => setShowModal(true)}
            className="btn-primary"
          >
            ➕ Ajouter un plat
          </button>
        </div>

        {planning.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-600 mb-4">Aucun plat programmé pour cette date</p>
            <button onClick={() => setShowModal(true)} className="btn-secondary">
              Ajouter des plats
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {planning.map((item) => (
              <div key={item.id} className="border-2 border-gray-200 rounded-lg p-4 hover:border-terracotta transition-colors">
                <div className="flex items-start justify-between mb-2">
                  <h4 className="font-bold text-navy">{item.name}</h4>
                  <button
                    onClick={() => handleRemoveDish(item.id)}
                    className="text-red-500 hover:text-red-700"
                  >
                    ✕
                  </button>
                </div>
                <p className="text-terracotta font-semibold mb-2">{formatPrice(item.price_cents)}</p>
                {item.image_path && (
                  <img
                    src={item.image_path}
                    alt={item.name}
                    className="w-full h-32 object-cover rounded"
                    onError={(e) => {
                      e.target.style.display = 'none';
                    }}
                  />
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal d'ajout */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-navy">Ajouter au menu du jour</h2>
              <button
                onClick={() => setShowModal(false)}
                className="text-gray-400 hover:text-gray-600 text-2xl"
              >
                ✕
              </button>
            </div>

            {availableDishes.length === 0 ? (
              <p className="text-center text-gray-600 py-8">
                Tous les plats disponibles sont déjà dans le menu
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {availableDishes.map((dish) => (
                  <div key={dish.id} className="border-2 border-gray-200 rounded-lg p-4 hover:border-terracotta transition-colors">
                    <h4 className="font-bold text-navy mb-1">{dish.name}</h4>
                    <p className="text-sm text-gray-600 mb-2 line-clamp-2">{dish.description}</p>
                    <div className="flex items-center justify-between">
                      <span className="text-terracotta font-semibold">{formatPrice(dish.price_cents)}</span>
                      <button
                        onClick={() => handleAddDish(dish.id)}
                        className="bg-terracotta text-white px-4 py-2 rounded-lg text-sm hover:bg-terracotta/90"
                      >
                        ✓ Ajouter
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Info */}
      <div className="bg-cream rounded-lg p-4 text-sm text-gray-700">
        <p className="font-semibold mb-2">💡 À savoir :</p>
        <ul className="space-y-1 text-xs">
          <li>• Le menu du jour s'affiche sur la page publique</li>
          <li>• Les clients peuvent commander uniquement les plats du menu du jour</li>
          <li>• Vous pouvez planifier le menu plusieurs jours à l'avance</li>
        </ul>
      </div>
    </div>
  );
};

export default MenuPlanning;
