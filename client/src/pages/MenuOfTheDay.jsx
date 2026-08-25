import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { menuAPI } from '../services/api';
import { useCart } from '../context/CartContext';
import DishCard from '../components/DishCard';
import { formatPrice } from '../utils/format';

const DEFAULT_TODAY_DISHES = [
  {
    id: 'motd-1',
    name: 'Ayimolou Royal (Riz & Haricots)',
    price_cents: 4500,
    price: 45,
    badge: 'Populaire',
    category: 'Plats Chauds',
    description: 'Riz aux haricots cuit à point, servi avec sauce tomate parfumée, œuf dur, piment noir fionfion et garniture.',
    image_url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCw1YMSBbClLyEykOhBOWhqAqFYLGk56g7K38ACFfEvzMNzkg4UNXuIPBY8-bkkYrnvZaLCMhiUbu7-sACOdnx_QGE9be8WEa-tdmMJwLnBgCyah9Jbp7q0UaTzGMNB7sEMrGxJaG9J3i388PaFex1bzGa5S5bYpreUk5hMSn7yUxjpyYU3fkIFISnCgYo8V9K5Rd1bp2vStOd_CXgZiIXszGW3_q4UehfoQf1eKz6-ly0QjNNxvjfgGQ',
    options: [
      { id: 'opt-1', name: 'Piment noir extra', price_cents: 500 },
      { id: 'opt-2', name: 'Portion Aloko (Plantains)', price_cents: 1500 }
    ]
  },
  {
    id: 'motd-2',
    name: 'Riz au gras au Poulet Mariné',
    price_cents: 5000,
    price: 50,
    badge: 'Chef',
    category: 'Plats Chauds',
    description: 'Riz rouge mijoté aux arômes d\'Afrique de l\'Ouest, accompagné d\'un quart de poulet tendre et légumes frais.',
    image_url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDNWoreuy1ANVjl9CFhXChAS0sSG_qcr94lvrNEXtUMIcW8uLTBSmGoKn0gQtECvUSljfRy6W4yuwrmtVxbcGxrh0p-b-HkY_8jxzPJ1HwWD_NI47R4ibHMMoQi8MXEDHWgnMAnBZY_4lQXj-5CI61rOM7F7ytII6XGuCGUyqGMQi9Ol4HQUdr_MwgVbyANezk6qbDA00MgRwL0ehHme5xf5zw4HPkEj4uYYqDn9CF-z0F7J2UahOvShw',
    options: [
      { id: 'opt-3', name: 'Cuisse supplémentaire', price_cents: 2000 },
      { id: 'opt-4', name: 'Sauce piquante', price_cents: 500 }
    ]
  },
  {
    id: 'motd-3',
    name: 'Jus de Bissap Maison (33cl)',
    price_cents: 1500,
    price: 15,
    badge: 'Frais',
    category: 'Boissons',
    description: 'Infusion rafraîchissante de fleurs d\'hibiscus biologiques, menthe et arôme de vanille.',
    image_url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCjGD-V06kApdTeD_tKN2f1tkv2Ak36pKbp-IrW2JUdDlaL_1vygmi521ViKPHfYqVGELviUKnILcyrm5ZFZbqEctKAJHUrER6gKq4UY74znlPI2iIMQAClv61_G9rdPZtREYsFhLnWoOqqkcbdh6qI-eTzw6sy_uQi3WRCnb2S-AhQeuAaAJNGx30WJley2YlVJANIS0hTqbc4D1nvUP_FsLThewZP1j-qNtupX3s5VbGqrYZaMyK00Q'
  }
];

const MenuOfTheDay = () => {
  const [menu, setMenu] = useState({ date: new Date().toISOString(), dishes: DEFAULT_TODAY_DISHES });
  const [loading, setLoading] = useState(true);

  // Customizer Modal state
  const [customizingDish, setCustomizingDish] = useState(null);
  const [selectedOptions, setSelectedOptions] = useState([]);
  const [customQuantity, setCustomQuantity] = useState(1);

  const { addToCart } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchMenu = async () => {
      try {
        const response = await menuAPI.getToday();
        if (response.data && response.data.dishes && response.data.dishes.length > 0) {
          setMenu(response.data);
        }
      } catch (error) {
        console.error('Erreur lors du chargement du menu du jour:', error);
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

  const dishesToDisplay = menu.dishes && menu.dishes.length > 0 ? menu.dishes : DEFAULT_TODAY_DISHES;

  return (
    <div className="w-full py-10 md:py-16">
      <div className="max-w-7xl mx-auto px-margin-mobile md:px-margin-desktop">
        {/* Header / Hero */}
        <div className="text-center max-w-3xl mx-auto mb-12 md:mb-16">
          <div className="inline-flex items-center gap-2 bg-primary-container/10 text-primary px-4 py-1.5 rounded-full font-label-md text-[13px] font-semibold mb-3">
            <span className="material-symbols-outlined text-[16px] text-secondary">stars</span>
            Fraîcheur Quotidienne & Fait Maison
          </div>
          <h1 className="font-display font-bold text-3xl md:text-5xl text-on-surface mb-3 tracking-tight">
            Menu du Jour
          </h1>
          <p className="font-body-lg text-body-lg text-on-surface-variant capitalize mb-2">
            📅 {formattedDate}
          </p>
          <p className="text-on-surface-variant/80 text-sm max-w-xl mx-auto">
            Chaque matin, nos cuisiniers préparent avec soin une sélection exclusive de plats frais inspirés des meilleures recettes ouest-africaines.
          </p>
        </div>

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
              Envie de découvrir toute notre carte ?
            </h2>
            <p className="font-body-md text-on-surface-variant text-sm md:text-base">
              Retrouvez l'ensemble de nos spécialités, snacks traditionnels et rafraîchissements sur notre carte complète.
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
                Quantité :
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

