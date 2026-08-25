import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { menuAPI, settingsAPI } from '../services/api';
import DishCard from '../components/DishCard';
import { useCart } from '../context/CartContext';

const DEFAULT_FEATURED_DISHES = [
  {
    id: 'f-1',
    name: 'Ayimolou',
    price_cents: 4500,
    price: 45,
    badge: 'Populaire',
    category: 'Plats Chauds',
    description: 'Riz aux haricots parfumé, accompagné de sa sauce tomate épicée, piment noir et œuf.',
    image_url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCw1YMSBbClLyEykOhBOWhqAqFYLGk56g7K38ACFfEvzMNzkg4UNXuIPBY8-bkkYrnvZaLCMhiUbu7-sACOdnx_QGE9be8WEa-tdmMJwLnBgCyah9Jbp7q0UaTzGMNB7sEMrGxJaG9J3i388PaFex1bzGa5S5bYpreUk5hMSn7yUxjpyYU3fkIFISnCgYo8V9K5Rd1bp2vStOd_CXgZiIXszGW3_q4UehfoQf1eKz6-ly0QjNNxvjfgGQ',
  },
  {
    id: 'f-2',
    name: 'Riz au gras',
    price_cents: 5000,
    price: 50,
    category: 'Plats Chauds',
    description: 'Riz mijoté dans un bouillon riche à la tomate et aux épices douces, avec poulet.',
    image_url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDNWoreuy1ANVjl9CFhXChAS0sSG_qcr94lvrNEXtUMIcW8uLTBSmGoKn0gQtECvUSljfRy6W4yuwrmtVxbcGxrh0p-b-HkY_8jxzPJ1HwWD_NI47R4ibHMMoQi8MXEDHWgnMAnBZY_4lQXj-5CI61rOM7F7ytII6XGuCGUyqGMQi9Ol4HQUdr_MwgVbyANezk6qbDA00MgRwL0ehHme5xf5zw4HPkEj4uYYqDn9CF-z0F7J2UahOvShw',
  },
  {
    id: 'f-3',
    name: 'Pastels (x3)',
    price_cents: 2500,
    price: 25,
    badge: 'Snack',
    category: 'Snacks',
    description: 'Beignets salés croustillants farcis au poisson ou à la viande, servis avec sauce piquante.',
    image_url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAAniyiyGyAyojUkvJ3XZCWAZBRstPrSvmgmbhJGeiucqMMEKfb50ZysBzcw1ZZoQCifbKDpNKcmhKEGopNI_e6UDs0eJgLTS7eHEitdB0nURtr7Esby8wwyg0Lt3ureQnh5hmB8GgqZnxd7HxekTKS1XQu5DPu4WuatScf31UBSwOh8S34hHNv-NPO-5ZUUdlvL2U5kytNjiIHwq5Ei1H1XYqxW7DspCZq1NMfbFzNqL35SAAbvUKyew',
  }
];

const CATEGORIES = ['Plats Chauds', 'Snacks', 'Protéines', 'Boissons'];

const Home = () => {
  const { addToCart } = useCart();
  const [selectedCategory, setSelectedCategory] = useState('Plats Chauds');
  const [dishes, setDishes] = useState(DEFAULT_FEATURED_DISHES);
  const [settings, setSettings] = useState({});
  const [promoAdded, setPromoAdded] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [dishesRes, settingsRes] = await Promise.allSettled([
          menuAPI.getAll(),
          settingsAPI.getAll()
        ]);
        
        if (dishesRes.status === 'fulfilled' && dishesRes.value.data && dishesRes.value.data.length > 0) {
          // Merge API dishes with default featured ones
          setDishes(dishesRes.value.data);
        }
        
        if (settingsRes.status === 'fulfilled' && settingsRes.value.data) {
          setSettings(settingsRes.value.data);
        }
      } catch (error) {
        console.error('Erreur lors du chargement des données:', error);
      }
    };

    fetchData();
  }, []);

  const handleAddPromo = () => {
    const promoDish = {
      id: 'promo-fionfion',
      name: 'Fionfion en boîte',
      price_cents: 2500,
      price: 25,
      description: 'Le condiment indispensable pour relever vos plats, maintenant disponible à emporter.',
      image_url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBYalNIh5Ki8YksOmg5XAat2R0RV03QZSBiUrL650VhE083cx17K2F5RSP1ezFwxP_yaIfYOF8DFQ-VRxYcN7aRQSCmD8rpqHM2In5jVzeiqNNOuhkcYTWJPlog4auaYQlU6Ke88Oi7l-wVgNzD5sfHbAZWMxofYlYR4WsOMfiGs8zW3VLEyGolEqsRCyahd2GiFnVw5A-mnYnJ6Qqx18vEi0-aigZXl4YUho9ZdUn-NcLINxUzYr-W8Q'
    };
    addToCart(promoDish);
    setPromoAdded(true);
    setTimeout(() => setPromoAdded(false), 1500);
  };

  const whatsappPhone = settings.whatsapp_number || '212600000001';
  const whatsappUrl = `https://wa.me/${whatsappPhone.replace(/[^0-9]/g, '')}?text=Bonjour%20Chop%20%26%20Spice%2C%20je%20souhaite%20commander`;

  // Filtered dishes
  const filteredDishes = dishes.filter(
    (d) => !selectedCategory || d.category === selectedCategory || selectedCategory === 'Plats Chauds'
  );
  const displayDishes = (filteredDishes.length > 0 ? filteredDishes : DEFAULT_FEATURED_DISHES).slice(0, 3);

  return (
    <div className="w-full">
      {/* Hero Section */}
      <header className="relative pt-24 md:pt-32 pb-20 md:pb-28 px-margin-mobile md:px-margin-desktop min-h-[600px] md:min-h-[750px] flex items-center justify-center overflow-hidden">
        {/* Background Photo & Soft Gradient Overlay */}
        <div className="absolute inset-0 z-0">
          <div
            className="bg-cover bg-center w-full h-full opacity-90 scale-105 transition-transform duration-1000"
            style={{
              backgroundImage: `url('https://lh3.googleusercontent.com/aida-public/AB6AXuCjGD-V06kApdTeD_tKN2f1tkv2Ak36pKbp-IrW2JUdDlaL_1vygmi521ViKPHfYqVGELviUKnILcyrm5ZFZbqEctKAJHUrER6gKq4UY74znlPI2iIMQAClv61_G9rdPZtREYsFhLnWoOqqkcbdh6qI-eTzw6sy_uQi3WRCnb2S-AhQeuAaAJNGx30WJley2YlVJANIS0hTqbc4D1nvUP_FsLThewZP1j-qNtupX3s5VbGqrYZaMyK00Q')`
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-surface via-surface/85 to-surface/30" />
        </div>

        {/* Hero Content */}
        <div className="relative z-10 max-w-4xl mx-auto text-center flex flex-col items-center">
          <h1 className="font-display font-bold text-3xl md:text-5xl lg:text-display-lg text-on-surface mb-md leading-tight">
            Les Saveurs de l'Afrique de l'Ouest, <br />
            <span className="text-primary">au cœur du Maroc.</span>
          </h1>

          <p className="font-body-lg text-body-lg text-on-surface-variant mb-lg max-w-2xl leading-relaxed">
            Découvrez une cuisine authentique, vibrante et généreuse. Nos plats sont préparés avec amour, fusionnant héritage culinaire ouest-africain et fraîcheur locale.
          </p>

          <div className="flex flex-col sm:flex-row gap-sm w-full sm:w-auto justify-center">
            <Link
              to="/menu"
              className="bg-primary-container text-on-primary rounded-full px-8 py-3.5 font-label-md text-label-md hover:opacity-90 transition-all shadow-[0_4px_12px_rgba(231,111,81,0.25)] text-center active:scale-95"
            >
              Voir le Menu
            </Link>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="border border-outline bg-surface-container-lowest text-on-surface rounded-full px-8 py-3.5 font-label-md text-label-md hover:border-primary-container hover:text-primary transition-all shadow-sm flex items-center justify-center gap-xs active:scale-95"
            >
              <span className="material-symbols-outlined text-[20px] text-tertiary">chat</span>
              Commander sur WhatsApp
            </a>
          </div>
        </div>
      </header>

      {/* Main Content Sections */}
      <main className="max-w-7xl mx-auto py-8">
        {/* Category Pills */}
        <section className="px-margin-mobile md:px-margin-desktop mb-12">
          <div
            className="flex overflow-x-auto gap-3 pb-2 hide-scrollbar scroll-smooth"
            style={{ scrollbarWidth: 'none' }}
          >
            {CATEGORIES.map((cat) => {
              const isSelected = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`whitespace-nowrap px-6 py-2.5 rounded-full font-label-md text-label-md transition-all duration-200 shadow-sm active:scale-95 ${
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
        </section>

        {/* Featured Section: Nos Incontournables */}
        <section className="px-margin-mobile md:px-margin-desktop mb-16">
          <div className="flex justify-between items-end mb-8">
            <div>
              <h2 className="font-headline-sm md:font-headline-md text-headline-sm md:text-headline-md font-bold font-display text-on-surface">
                Nos Incontournables
              </h2>
            </div>
            <Link
              to="/menu"
              className="text-primary font-label-md hover:underline flex items-center gap-1"
            >
              Voir tout <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
            {displayDishes.map((dish, idx) => (
              <DishCard key={dish.id || idx} dish={dish} />
            ))}
          </div>
        </section>

        {/* Promotional Banner: Fionfion en boîte */}
        <section className="px-margin-mobile md:px-margin-desktop mb-16">
          <div className="bg-surface-container-high rounded-2xl overflow-hidden shadow-sm relative flex flex-col md:flex-row items-center border border-outline-variant/20">
            <div className="w-full md:w-1/2 p-8 md:p-12 z-10 flex flex-col items-start justify-center">
              <div className="bg-primary-container text-on-primary px-3.5 py-1 rounded-full font-label-md text-[13px] font-semibold mb-3 inline-block shadow-sm">
                Nouveau
              </div>
              <h2 className="font-headline-sm md:font-headline-md text-headline-sm md:text-headline-md font-bold font-display text-on-surface mb-2">
                Fionfion en boîte
              </h2>
              <p className="font-body-md text-body-md text-on-surface-variant mb-6 leading-relaxed">
                Le condiment indispensable pour relever vos plats, maintenant disponible à emporter.
              </p>
              <div className="flex items-center gap-4">
                <span className="font-headline-sm text-headline-sm font-bold text-primary">
                  25 DH seulement !
                </span>
                <button
                  onClick={handleAddPromo}
                  className={`bg-primary-container text-on-primary rounded-full p-3 hover:opacity-90 transition-all shadow-[0_4px_12px_rgba(231,111,81,0.25)] flex items-center justify-center active:scale-95 ${
                    promoAdded ? 'bg-tertiary-fixed text-on-tertiary-fixed' : ''
                  }`}
                  title="Ajouter au panier"
                >
                  <span className="material-symbols-outlined text-[22px]">
                    {promoAdded ? 'check' : 'shopping_cart'}
                  </span>
                </button>
              </div>
            </div>

            <div className="w-full md:w-1/2 h-64 md:h-80 relative overflow-hidden">
              <div
                className="absolute inset-0 bg-cover bg-center h-full w-full hover:scale-105 transition-transform duration-700"
                style={{
                  backgroundImage: `url('https://lh3.googleusercontent.com/aida-public/AB6AXuBYalNIh5Ki8YksOmg5XAat2R0RV03QZSBiUrL650VhE083cx17K2F5RSP1ezFwxP_yaIfYOF8DFQ-VRxYcN7aRQSCmD8rpqHM2In5jVzeiqNNOuhkcYTWJPlog4auaYQlU6Ke88Oi7l-wVgNzD5sfHbAZWMxofYlYR4WsOMfiGs8zW3VLEyGolEqsRCyahd2GiFnVw5A-mnYnJ6Qqx18vEi0-aigZXl4YUho9ZdUn-NcLINxUzYr-W8Q')`
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-r from-surface-container-high via-surface-container-high/40 to-transparent hidden md:block" />
            </div>
          </div>
        </section>

        {/* Testimonials: Ils ont adoré */}
        <section className="px-margin-mobile md:px-margin-desktop mb-12">
          <div className="text-center mb-10">
            <h2 className="font-headline-sm md:font-headline-md text-headline-sm md:text-headline-md font-bold font-display text-on-surface">
              Ils ont adoré
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Testimonial 1 */}
            <div className="bg-surface-container-lowest p-6 rounded-2xl shadow-sm border border-outline-variant/20 flex flex-col justify-between hover:shadow-md transition-shadow">
              <div>
                <div className="flex text-secondary-container text-secondary mb-3 gap-0.5">
                  <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                  <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                  <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                  <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                  <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                </div>
                <p className="font-body-md text-body-md text-on-surface-variant mb-4 italic">
                  "Le meilleur Ayimolou que j'ai mangé au Maroc ! Les saveurs sont authentiques, on se croirait à Lomé."
                </p>
              </div>
              <p className="font-label-md text-label-md text-on-surface font-semibold">
                — Sarah T.
              </p>
            </div>

            {/* Testimonial 2 */}
            <div className="bg-surface-container-lowest p-6 rounded-2xl shadow-sm border border-outline-variant/20 flex flex-col justify-between hover:shadow-md transition-shadow">
              <div>
                <div className="flex text-secondary-container text-secondary mb-3 gap-0.5">
                  <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                  <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                  <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                  <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                  <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                </div>
                <p className="font-body-md text-body-md text-on-surface-variant mb-4 italic">
                  "Les pastels sont incroyablement croustillants et la sauce... un délice absolu. Service rapide sur WhatsApp."
                </p>
              </div>
              <p className="font-label-md text-label-md text-on-surface font-semibold">
                — Youssef B.
              </p>
            </div>

            {/* Testimonial 3 */}
            <div className="bg-surface-container-lowest p-6 rounded-2xl shadow-sm border border-outline-variant/20 flex flex-col justify-between hover:shadow-md transition-shadow">
              <div>
                <div className="flex text-secondary-container text-secondary mb-3 gap-0.5">
                  <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                  <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                  <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                  <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                  <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>star_half</span>
                </div>
                <p className="font-body-md text-body-md text-on-surface-variant mb-4 italic">
                  "Une belle découverte. Le riz au gras est généreux et parfumé. Parfait pour un repas réconfortant."
                </p>
              </div>
              <p className="font-label-md text-label-md text-on-surface font-semibold">
                — Amina K.
              </p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default Home;

