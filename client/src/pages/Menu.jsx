import React, { useEffect, useState, useMemo } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { dishesAPI } from '../services/api';
import DishCard from '../components/DishCard';
import { useCart } from '../context/CartContext';
import { formatPrice } from '../utils/format';

const DEFAULT_DISHES = [
  {
    id: 'm-1',
    name: 'Ayimolou',
    price_cents: 4500,
    price: 45,
    badge: 'Populaire',
    category: 'Plats Chauds',
    description: 'Riz aux haricots parfumé, accompagné de sa sauce tomate épicée, piment noir et œuf.',
    image_url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCw1YMSBbClLyEykOhBOWhqAqFYLGk56g7K38ACFfEvzMNzkg4UNXuIPBY8-bkkYrnvZaLCMhiUbu7-sACOdnx_QGE9be8WEa-tdmMJwLnBgCyah9Jbp7q0UaTzGMNB7sEMrGxJaG9J3i388PaFex1bzGa5S5bYpreUk5hMSn7yUxjpyYU3fkIFISnCgYo8V9K5Rd1bp2vStOd_CXgZiIXszGW3_q4UehfoQf1eKz6-ly0QjNNxvjfgGQ',
    options: [
      { id: 'opt-1', name: 'Piment noir extra fort', price_cents: 500 },
      { id: 'opt-2', name: 'Œuf dur supplémentaire', price_cents: 500 },
      { id: 'opt-3', name: 'Portion de bananes plantains frites (Aloko)', price_cents: 1500 }
    ]
  },
  {
    id: 'm-2',
    name: 'Riz au gras (Jollof Rice)',
    price_cents: 5000,
    price: 50,
    category: 'Plats Chauds',
    description: 'Riz mijoté dans un bouillon riche à la tomate et aux épices douces, avec poulet tendre.',
    image_url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDNWoreuy1ANVjl9CFhXChAS0sSG_qcr94lvrNEXtUMIcW8uLTBSmGoKn0gQtECvUSljfRy6W4yuwrmtVxbcGxrh0p-b-HkY_8jxzPJ1HwWD_NI47R4ibHMMoQi8MXEDHWgnMAnBZY_4lQXj-5CI61rOM7F7ytII6XGuCGUyqGMQi9Ol4HQUdr_MwgVbyANezk6qbDA00MgRwL0ehHme5xf5zw4HPkEj4uYYqDn9CF-z0F7J2UahOvShw',
    options: [
      { id: 'opt-4', name: 'Cuisse de poulet supplémentaire', price_cents: 2000 },
      { id: 'opt-5', name: 'Sauce piquante maison', price_cents: 500 }
    ]
  },
  {
    id: 'm-3',
    name: 'Pastels croustillants (x3)',
    price_cents: 2500,
    price: 25,
    badge: 'Snack',
    category: 'Snacks',
    description: 'Beignets salés croustillants farcis au poisson ou à la viande, servis avec sauce piquante.',
    image_url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAAniyiyGyAyojUkvJ3XZCWAZBRstPrSvmgmbhJGeiucqMMEKfb50ZysBzcw1ZZoQCifbKDpNKcmhKEGopNI_e6UDs0eJgLTS7eHEitdB0nURtr7Esby8wwyg0Lt3ureQnh5hmB8GgqZnxd7HxekTKS1XQu5DPu4WuatScf31UBSwOh8S34hHNv-NPO-5ZUUdlvL2U5kytNjiIHwq5Ei1H1XYqxW7DspCZq1NMfbFzNqL35SAAbvUKyew',
    options: [
      { id: 'opt-6', name: 'Farce : Tout Poisson', price_cents: 0 },
      { id: 'opt-7', name: 'Farce : Tout Viande', price_cents: 0 },
      { id: 'opt-8', name: 'Sauce piment rouge double', price_cents: 500 }
    ]
  },
  {
    id: 'm-4',
    name: 'Fionfion en boîte (Condiment)',
    price_cents: 2500,
    price: 25,
    badge: 'Nouveau',
    category: 'Snacks',
    description: 'Le condiment noir traditionnel indispensable pour relever vos plats, maintenant en bocal à emporter.',
    image_url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBYalNIh5Ki8YksOmg5XAat2R0RV03QZSBiUrL650VhE083cx17K2F5RSP1ezFwxP_yaIfYOF8DFQ-VRxYcN7aRQSCmD8rpqHM2In5jVzeiqNNOuhkcYTWJPlog4auaYQlU6Ke88Oi7l-wVgNzD5sfHbAZWMxofYlYR4WsOMfiGs8zW3VLEyGolEqsRCyahd2GiFnVw5A-mnYnJ6Qqx18vEi0-aigZXl4YUho9ZdUn-NcLINxUzYr-W8Q'
  },
  {
    id: 'm-5',
    name: 'Poulet Braisé & Aloko',
    price_cents: 6000,
    price: 60,
    category: 'Protéines',
    description: 'Quart de poulet mariné aux épices du terroir, braisé au charbon et servi avec bananes frites.',
    image_url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDNWoreuy1ANVjl9CFhXChAS0sSG_qcr94lvrNEXtUMIcW8uLTBSmGoKn0gQtECvUSljfRy6W4yuwrmtVxbcGxrh0p-b-HkY_8jxzPJ1HwWD_NI47R4ibHMMoQi8MXEDHWgnMAnBZY_4lQXj-5CI61rOM7F7ytII6XGuCGUyqGMQi9Ol4HQUdr_MwgVbyANezk6qbDA00MgRwL0ehHme5xf5zw4HPkEj4uYYqDn9CF-z0F7J2UahOvShw'
  },
  {
    id: 'm-6',
    name: 'Jus de Bissap Maison (33cl)',
    price_cents: 1500,
    price: 15,
    category: 'Boissons',
    description: 'Infusion fraîche de fleurs d\'hibiscus, menthe fraîche et une touche de vanille naturelle.',
    image_url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCjGD-V06kApdTeD_tKN2f1tkv2Ak36pKbp-IrW2JUdDlaL_1vygmi521ViKPHfYqVGELviUKnILcyrm5ZFZbqEctKAJHUrER6gKq4UY74znlPI2iIMQAClv61_G9rdPZtREYsFhLnWoOqqkcbdh6qI-eTzw6sy_uQi3WRCnb2S-AhQeuAaAJNGx30WJley2YlVJANIS0hTqbc4D1nvUP_FsLThewZP1j-qNtupX3s5VbGqrYZaMyK00Q'
  },
  {
    id: 'm-7',
    name: 'Jus de Gingembre Pressé (33cl)',
    price_cents: 1500,
    price: 15,
    category: 'Boissons',
    description: 'Pur jus de gingembre frais tonifiant, adouci avec ananas et citron vert.',
    image_url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCjGD-V06kApdTeD_tKN2f1tkv2Ak36pKbp-IrW2JUdDlaL_1vygmi521ViKPHfYqVGELviUKnILcyrm5ZFZbqEctKAJHUrER6gKq4UY74znlPI2iIMQAClv61_G9rdPZtREYsFhLnWoOqqkcbdh6qI-eTzw6sy_uQi3WRCnb2S-AhQeuAaAJNGx30WJley2YlVJANIS0hTqbc4D1nvUP_FsLThewZP1j-qNtupX3s5VbGqrYZaMyK00Q'
  }
];

const CATEGORIES = ['Tous', 'Plats Chauds', 'Snacks', 'Protéines', 'Boissons'];

const Menu = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCategory = searchParams.get('category') || 'Tous';

  const [dishes, setDishes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [searchQuery, setSearchQuery] = useState('');
  const [error, setError] = useState('');

  // Options Modal State
  const [customizingDish, setCustomizingDish] = useState(null);
  const [selectedOptions, setSelectedOptions] = useState([]);
  const [customQuantity, setCustomQuantity] = useState(1);

  const { addToCart } = useCart();

  useEffect(() => {
    const urlCategory = searchParams.get('category');
    if (urlCategory && CATEGORIES.includes(urlCategory)) {
      setSelectedCategory(urlCategory);
    }
  }, [searchParams]);

  useEffect(() => {
    const fetchDishes = async () => {
      try {
        const response = await dishesAPI.getAll();
        setDishes(response.data || []);
      } catch (error) {
        console.error('Erreur lors du chargement des plats:', error);
        setError('Impossible de charger la carte. Veuillez réessayer.');
      } finally {
        setLoading(false);
      }
    };

    fetchDishes();
  }, []);

  const handleCategoryChange = (category) => {
    setSelectedCategory(category);
    if (category === 'Tous') {
      searchParams.delete('category');
      setSearchParams(searchParams);
    } else {
      setSearchParams({ category });
    }
  };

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

  // Filter dishes
  const filteredDishes = useMemo(() => {
    return dishes.filter((dish) => {
      const matchCategory =
        selectedCategory === 'Tous' || dish.category === selectedCategory;
      const matchSearch =
        dish.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (dish.description && dish.description.toLowerCase().includes(searchQuery.toLowerCase()));
      return matchCategory && matchSearch;
    });
  }, [dishes, selectedCategory, searchQuery]);

  return (
    <div className="w-full py-10 md:py-16">
      <div className="max-w-7xl mx-auto px-margin-mobile md:px-margin-desktop">
        {/* Header Section */}
        <div className="text-center max-w-3xl mx-auto mb-10 md:mb-14">
          <span className="bg-primary-container/10 text-primary px-4 py-1.5 rounded-full font-label-md text-[13px] font-semibold mb-3 inline-block">
            Authentique & Savoureux
          </span>
          <h1 className="font-display font-bold text-3xl md:text-5xl text-on-surface mb-3 tracking-tight">
            Notre Carte &amp; Spécialités
          </h1>
          <p className="font-body-lg text-body-lg text-on-surface-variant leading-relaxed">
            Plongez dans les saveurs généreuses d'Afrique de l'Ouest : plats mijotés, sauces emblématiques et snacks croustillants.
          </p>
        </div>

        {/* Search & Category Filter Section */}
        <div className="mb-10 flex flex-col md:flex-row gap-4 items-center justify-between">
          {/* Search bar */}
          <div className="relative w-full md:w-80">
            <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-outline text-[20px]">
              search
            </span>
            <input
              type="text"
              placeholder="Rechercher un plat..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-surface-container-lowest border border-outline-variant/40 rounded-full focus:border-primary focus:outline-none text-sm text-on-surface shadow-sm"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-outline hover:text-on-surface"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            )}
          </div>

          {/* Category Pills */}
          <div
            className="flex overflow-x-auto gap-2 pb-2 w-full md:w-auto hide-scrollbar scroll-smooth"
            style={{ scrollbarWidth: 'none' }}
          >
            {CATEGORIES.map((cat) => {
              const isSelected = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  onClick={() => handleCategoryChange(cat)}
                  className={`whitespace-nowrap px-5 py-2 rounded-full font-label-md text-sm transition-all duration-200 shadow-sm active:scale-95 ${
                    isSelected
                      ? 'bg-primary-container text-on-primary font-bold shadow-[0_4px_12px_rgba(231,111,81,0.2)]'
                      : 'bg-surface-container text-on-surface-variant hover:bg-surface-container-highest'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Dishes Grid */}
        {filteredDishes.length === 0 ? (
          <div className="text-center py-16 bg-surface-container-lowest rounded-2xl border border-outline-variant/20 max-w-lg mx-auto">
            <span className="material-symbols-outlined text-4xl text-outline mb-2">
              restaurant_menu
            </span>
            <p className="text-on-surface font-semibold text-lg mb-1">
              Aucun plat trouvé
            </p>
            <p className="text-on-surface-variant text-sm mb-4">
              Essayez de modifier votre recherche ou sélectionnez une autre catégorie.
            </p>
            <button
              onClick={() => {
                setSelectedCategory('Tous');
                setSearchQuery('');
              }}
              className="btn-outline text-xs px-4 py-2"
            >
              Réinitialiser les filtres
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
            {filteredDishes.map((dish) => (
              <DishCard
                key={dish.id}
                dish={dish}
                onSelect={dish.options && dish.options.length > 0 ? () => handleOpenCustomizer(dish) : null}
              />
            ))}
          </div>
        )}

        {/* Call To Action Banner */}
        <div className="mt-16 bg-surface-container-high rounded-3xl p-8 md:p-12 text-center relative overflow-hidden border border-outline-variant/20 shadow-sm flex flex-col items-center">
          <div className="absolute inset-0 pointer-events-none bogolan-pattern opacity-10" />
          <div className="relative z-10 max-w-2xl">
            <h2 className="font-display font-bold text-2xl md:text-4xl text-on-surface mb-3">
              Envie d'une commande personnalisée ?
            </h2>
            <p className="font-body-md text-on-surface-variant mb-6 leading-relaxed">
              Pour les grands événements, plateaux traiteur ou demandes spéciales, contactez-nous directement sur WhatsApp pour un service sur-mesure.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link to="/commander" className="btn-primary">
                Voir mon panier
              </Link>
              <a
                href="https://wa.me/212600000001?text=Bonjour%20Chop%20%26%20Spice%2C%20je%20souhaite%20commander"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-outline flex items-center justify-center gap-2"
              >
                <span className="material-symbols-outlined text-tertiary text-[20px]">chat</span>
                Écrire sur WhatsApp
              </a>
            </div>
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

export default Menu;
