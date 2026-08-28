import React, { createContext, useEffect, useState, useContext } from 'react';

const CartContext = createContext(null);
const STORAGE_KEY = 'darna-delices.cart.v1';

const readCart = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved?.items)
      ? saved.items.filter((item) => Number.isInteger(item?.dish?.id) && Number.isInteger(item?.quantity) && item.quantity > 0 && Number.isFinite(item?.unitPrice) && Array.isArray(item?.selectedOptions) && Array.isArray(item?.optionDetails))
      : [];
  } catch {
    return [];
  }
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart doit être utilisé dans un CartProvider');
  }
  return context;
};

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState(readCart);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, items: cartItems }));
  }, [cartItems]);

  const addToCart = (dish, quantity = 1, selectedOptions = []) => {
    if (!dish?.id || (dish.is_available !== undefined && !dish.is_available) || !Number.isInteger(quantity) || quantity < 1) return;
    // Calculer le prix avec les options
    let itemPrice = dish.price_cents;
    const optionDetails = [];

    if (selectedOptions && selectedOptions.length > 0) {
      selectedOptions.forEach(optionId => {
        const option = dish.options?.find(opt => opt.id === optionId);
        if (option) {
          itemPrice += option.price_cents;
          optionDetails.push({
            id: option.id,
            name: option.name,
            price_cents: option.price_cents
          });
        }
      });
    }

    // Vérifier si l'item existe déjà avec les mêmes options
    const normalizedOptions = [...selectedOptions].sort((a, b) => a - b);
    const existingItemIndex = cartItems.findIndex(
      item => item.dish.id === dish.id && JSON.stringify(item.selectedOptions) === JSON.stringify(normalizedOptions)
    );

    if (existingItemIndex > -1) {
      // Augmenter la quantité
      const newItems = [...cartItems];
      newItems[existingItemIndex].quantity += quantity;
      setCartItems(newItems);
    } else {
      // Ajouter un nouvel item
      setCartItems([
        ...cartItems,
        {
          dish,
          quantity,
          selectedOptions: normalizedOptions,
          optionDetails,
          unitPrice: itemPrice
        }
      ]);
    }
  };

  const removeFromCart = (index) => {
    setCartItems((items) => items.filter((_, i) => i !== index));
  };

  const updateQuantity = (index, newQuantity) => {
    if (newQuantity <= 0) {
      removeFromCart(index);
      return;
    }

    if (!Number.isInteger(newQuantity)) return;
    setCartItems((items) => items.map((item, i) => i === index ? { ...item, quantity: newQuantity } : item));
  };

  const clearCart = () => {
    setCartItems([]);
  };

  const getTotal = () => {
    return cartItems.reduce((total, item) => {
      return total + (item.unitPrice * item.quantity);
    }, 0);
  };

  const getItemCount = () => {
    return cartItems.reduce((count, item) => count + item.quantity, 0);
  };

  const value = {
    cartItems,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    getTotal,
    getItemCount
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};
