import React, { createContext, useState, useContext } from 'react';

const CartContext = createContext(null);

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart doit être utilisé dans un CartProvider');
  }
  return context;
};

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);

  const addToCart = (dish, quantity = 1, selectedOptions = []) => {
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
    const existingItemIndex = cartItems.findIndex(
      item => 
        item.dish.id === dish.id && 
        JSON.stringify(item.selectedOptions) === JSON.stringify(selectedOptions)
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
          selectedOptions,
          optionDetails,
          unitPrice: itemPrice
        }
      ]);
    }
  };

  const removeFromCart = (index) => {
    setCartItems(cartItems.filter((_, i) => i !== index));
  };

  const updateQuantity = (index, newQuantity) => {
    if (newQuantity <= 0) {
      removeFromCart(index);
      return;
    }

    const newItems = [...cartItems];
    newItems[index].quantity = newQuantity;
    setCartItems(newItems);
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
