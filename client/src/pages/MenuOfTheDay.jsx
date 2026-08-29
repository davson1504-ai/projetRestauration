import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { menuAPI } from '../services/api';
import { useCart } from '../context/useCart';
import DishCard from '../components/DishCard';
import { formatPrice } from '../utils/format';


const MenuOfTheDay = () => {
  const [menu, setMenu] = useState({ date: new Date().toISOString(), dishes: [] });
  const [, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Customizer Modal state
  const [customizingDish, setCustomizingDish] = useState(null);
  const [selectedOptions, setSelectedOptions] = useState([]);
  const [customQuantity, setCustomQuantity] = useState(1);

  const { addToCart } = useCart();


  useEffect(() => {
    const fetchMenu = async () => {
      try {
        const response = await menuAPI.getToday();
        setMenu(response.data || { date: new Date().toISOString(), dishes: [] });
      } catch (error) {
        console.error('Erreur lors du chargement du menu du jour:', error);
        setError('Impossible de charger le menu du jour.');
      } finally {
        setLoading(false);
      }
    };

    fetchMenu();
  }, []);

  const handleOpenCustomizer = (dish) => {
    if (dish.options && dish.options.length > 0) {
      setCustomizingDish(dish);
      setSelectedOptions([]);
      setCustomQuantity(1);
    } else {
      addToCart(dish, 1, []);
    }
  };

  const handleOptionToggle = (optionId) => {
    if (selectedOptions.includes(optionId)) {
      setSelectedOptions(selectedOptions.filter((id) => id !== optionId));
    } else {
      setSelectedOptions([...selectedOptions, optionId]);
    }
  };

  const handleConfirmCustomization = () => {
    if (customizingDish) {
      addToCart(customizingDish, customQuantity, selectedOptions);
      setCustomizingDish(null);
      setSelectedOptions([]);
      setCustomQuantity(1);
    }
  };

  const formattedDate = new Date(menu.date || Date.now()).toLocaleDateString('fr-MA', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  const dishesToDisplay = menu.dishes || [];

  return (
    <div className="w-full py-10 md:py-16">
      <div className="max-w-7xl mx-auto px-margin-mobile md:px-margin-desktop">
        {/* Header / Hero */}
        <div className="text-center max-w-3xl mx-auto mb-12 md:mb-16">
          <div className="inline-flex items-center gap-2 bg-primary-container/10 text-primary px-4 py-1.5 rounded-full font-label-md text-[13px] font-semibold mb-3">
            <span className="material-symbols-outlined text-[16px] text-secondary">stars</span>
            FraÃ®cheur Quotidienne & Fait Maison
          </div>
          <h1 className="font-display font-bold text-3xl md:text-5xl text-on-surface mb-3 tracking-tight">
            Menu du Jour
          </h1>
          <p className="font-body-lg text-body-lg text-on-surface-variant capitalize mb-2">
            ðŸ“… {formattedDate}
          </p>
          <p className="text-on-surface-variant/80 text-sm max-w-xl mx-auto">
            Chaque matin, nos cuisiniers prÃ©parent avec soin une sÃ©lection exclusive de plats frais inspirÃ©s des meilleures recettes ouest-africaines.
          </p>
        </div>

        {error && <p role="alert" className="mb-6 text-center text-sm text-error">{error}</p>}
        {/* Dishes Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 mb-16">
          {dishesToDisplay.map((dish) => (
            <DishCard
              key={dish.id}
              dish={dish}
              onSelect={dish.options && dish.options.length > 0 ? () => handleOpenCustomizer(dish) : null}
            />
          ))}
        </div>

        {/* Bottom Banner */}
        <div className="bg-surface-container-high rounded-3xl p-8 md:p-12 border border-outline-variant/20 relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="max-w-xl">
            <h2 className="font-display font-bold text-2xl md:text-3xl text-on-surface mb-2">
              Envie de dÃ©couvrir toute notre carte ?
            </h2>
            <p className="font-body-md text-on-surface-variant text-sm md:text-base">
              Retrouvez l'ensemble de nos spÃ©cialitÃ©s, snacks traditionnels et rafraÃ®chissements sur notre carte complÃ¨te.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
            <Link to="/menu" className="btn-primary text-center">
              Consulter la Carte
            </Link>
            <Link to="/commander" className="btn-outline text-center">
              Passer Commande
            </Link>
          </div>
        </div>
      </div>

      {/* Options & Customization Modal */}
      {customizingDish && (
        <div className="fixed inset-0 bg-on-surface/40 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="bg-surface-container-lowest rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 md:p-8 shadow-2xl border border-outline-variant/30">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h2 className="font-display font-bold text-2xl text-on-surface">
                  {customizingDish.name}
                </h2>
                <p className="text-primary font-bold text-lg">
                  {customizingDish.price_cents ? formatPrice(customizingDish.price_cents) : `${customizingDish.price} DH`}
                </p>
              </div>
              <button
                onClick={() => setCustomizingDish(null)}
                className="text-on-surface-variant hover:text-primary p-1 rounded-full"
              >
                <span className="material-symbols-outlined text-[24px]">close</span>
              </button>
            </div>

            <p className="text-on-surface-variant text-sm mb-6">
              {customizingDish.description}
            </p>

            {/* Options list */}
            {customizingDish.options && customizingDish.options.length > 0 && (
              <div className="mb-6">
                <h3 className="font-label-md text-sm text-on-surface mb-3 font-bold">
                  Personnalisez votre plat :
                </h3>
                <div className="space-y-2.5">
                  {customizingDish.options.map((option) => {
                    const isChecked = selectedOptions.includes(option.id);
                    return (
                      <label
                        key={option.id}
                        className={`flex items-center justify-between p-3.5 rounded-2xl border cursor-pointer transition-all ${
                          isChecked
                            ? 'border-primary bg-primary/5 text-primary'
                            : 'border-outline-variant/40 bg-surface-container-lowest text-on-surface hover:border-outline'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => handleOptionToggle(option.id)}
                            className="h-5 w-5 rounded text-primary focus:ring-primary border-outline-variant"
                          />
                          <span className="font-medium text-sm">{option.name}</span>
                        </div>
                        {option.price_cents > 0 && (
                          <span className="text-sm font-bold text-primary">
                            +{formatPrice(option.price_cents)}
                          </span>
                        )}
                      </label>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Quantity Selector */}
            <div className="mb-8 flex items-center justify-between pt-2 border-t border-outline-variant/20">
              <span className="font-label-md text-sm text-on-surface font-semibold">
                QuantitÃ© :
              </span>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setCustomQuantity(Math.max(1, customQuantity - 1))}
                  className="bg-surface-container hover:bg-surface-container-highest text-on-surface font-bold w-9 h-9 rounded-full flex items-center justify-center transition-colors"
                >
                  <span className="material-symbols-outlined text-[18px]">remove</span>
                </button>
                <span className="text-lg font-bold text-on-surface w-6 text-center">
                  {customQuantity}
                </span>
                <button
                  onClick={() => setCustomQuantity(customQuantity + 1)}
                  className="bg-surface-container hover:bg-surface-container-highest text-on-surface font-bold w-9 h-9 rounded-full flex items-center justify-center transition-colors"
                >
                  <span className="material-symbols-outlined text-[18px]">add</span>
                </button>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="flex gap-3">
              <button
                onClick={() => setCustomizingDish(null)}
                className="flex-1 btn-outline py-2.5 text-center"
              >
                Annuler
              </button>
              <button
                onClick={handleConfirmCustomization}
                className="flex-1 btn-primary py-2.5 text-center"
              >
                Ajouter au panier ({customQuantity})
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MenuOfTheDay;
