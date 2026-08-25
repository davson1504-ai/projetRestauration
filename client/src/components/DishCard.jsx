import React, { useState } from 'react';
import { formatPrice } from '../utils/format';
import { getDishImageUrl, getPlaceholderImageUrl } from '../utils/images';
import { useCart } from '../context/CartContext';

const DishCard = ({ dish, onSelect, badge }) => {
  const { addToCart } = useCart();
  const [added, setAdded] = useState(false);

  const imageSrc = dish.image_url || getDishImageUrl(dish.image_path);
  const fallbackSrc = getPlaceholderImageUrl('🍲');

  const displayBadge = badge || dish.badge || dish.tag || (dish.category === 'Snacks' ? 'Snack' : null);

  const displayPrice = dish.price_cents !== undefined
    ? formatPrice(dish.price_cents)
    : `${dish.price || 0} DH`;

  const handleAdd = (e) => {
    e.stopPropagation();
    if (onSelect) {
      onSelect(dish);
    } else {
      addToCart(dish);
      setAdded(true);
      setTimeout(() => setAdded(false), 1200);
    }
  };

  const getBadgeClass = (b) => {
    if (b === 'Populaire') return 'bg-tertiary-container text-on-tertiary-container';
    if (b === 'Snack') return 'bg-secondary-container text-on-secondary-container';
    if (b === 'Nouveau') return 'bg-primary-container text-on-primary';
    return 'bg-surface-container-high text-on-surface-variant';
  };

  return (
    <article className="bg-surface-container-lowest rounded-xl shadow-[0_4px_12px_rgba(231,111,81,0.05)] food-card-hover overflow-hidden flex flex-col image-zoom-hover border border-outline-variant/20 transition-all duration-300">
      {/* Image Container */}
      <div className="h-48 overflow-hidden relative bg-surface-container">
        <img
          src={imageSrc}
          alt={dish.name}
          className="w-full h-full object-cover"
          onError={(e) => {
            e.target.src = fallbackSrc;
          }}
        />
        {displayBadge && (
          <div className={`absolute top-sm right-sm px-2.5 py-1 rounded-full font-label-md text-[12px] font-semibold shadow-sm ${getBadgeClass(displayBadge)}`}>
            {displayBadge}
          </div>
        )}
      </div>

      {/* Card Body */}
      <div className="p-md flex flex-col flex-grow">
        <div className="flex justify-between items-start mb-xs border-b border-outline-variant/30 border-dashed pb-sm">
          <h3 className="font-title-lg text-title-lg text-on-surface font-semibold">
            {dish.name}
          </h3>
          <span className="font-title-lg text-title-lg font-bold text-primary-container whitespace-nowrap ml-2">
            {displayPrice}
          </span>
        </div>

        <p className="text-on-surface-variant font-body-md text-body-md flex-grow mb-md pt-xs line-clamp-2">
          {dish.description}
        </p>

        <button
          onClick={handleAdd}
          className={`w-full border border-outline bg-surface-container-lowest text-on-surface rounded-full py-2 font-label-md text-label-md hover:border-primary-container hover:text-primary transition-all duration-200 flex justify-center items-center gap-xs shadow-sm active:scale-95 ${
            added ? 'bg-tertiary-fixed text-on-tertiary-fixed border-tertiary-fixed' : ''
          }`}
        >
          <span className="material-symbols-outlined text-[18px]">
            {added ? 'check' : 'add'}
          </span>
          {added ? 'Ajouté !' : 'Ajouter'}
        </button>
      </div>
    </article>
  );
};

export default DishCard;

