'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext();

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState([]);
  const [isInitialized, setIsInitialized] = useState(false);

  // Load cart from localStorage on mount
  useEffect(() => {
    const savedCart = localStorage.getItem('bs_cart');
    if (savedCart) {
      try {
        setCartItems(JSON.parse(savedCart));
      } catch (e) {
        console.error("Erreur lors du chargement du panier :", e);
      }
    }
    setIsInitialized(true);
  }, []);

  // Save cart to localStorage when it changes
  useEffect(() => {
    if (isInitialized) {
      localStorage.setItem('bs_cart', JSON.stringify(cartItems));
    }
  }, [cartItems, isInitialized]);

  const addToCart = (product, quantity = 1, selectedColor = null) => {
    const color = selectedColor || (product.colors && product.colors[0]) || 'Standard';
    
    setCartItems((prevItems) => {
      const existingItemIndex = prevItems.findIndex(
        (item) => item.id === product.id && item.selectedColor === color
      );

      const price = product.discountPercent > 0
        ? product.price * (1 - product.discountPercent / 100)
        : product.price;

      if (existingItemIndex > -1) {
        const newItems = [...prevItems];
        newItems[existingItemIndex].quantity += quantity;
        return newItems;
      } else {
        return [
          ...prevItems,
          {
            id: product.id,
            name: product.name,
            price: price,
            originalPrice: product.price,
            discountPercent: product.discountPercent,
            image: product.images[0],
            selectedColor: color,
            quantity: quantity,
          },
        ];
      }
    });
  };

  const removeFromCart = (productId, selectedColor) => {
    setCartItems((prevItems) =>
      prevItems.filter((item) => !(item.id === productId && item.selectedColor === selectedColor))
    );
  };

  const updateQuantity = (productId, selectedColor, quantity) => {
    if (quantity <= 0) return;
    setCartItems((prevItems) =>
      prevItems.map((item) =>
        item.id === productId && item.selectedColor === selectedColor
          ? { ...item, quantity: quantity }
          : item
      )
    );
  };

  const clearCart = () => {
    setCartItems([]);
  };

  // Calculations
  const cartCount = cartItems.reduce((total, item) => total + item.quantity, 0);
  
  const cartSubtotal = cartItems.reduce((total, item) => total + (item.price * item.quantity), 0);
  
  // Shipping: Free if subtotal > 2,000,000 FCFA, else 50,000 FCFA. 0 if cart empty.
  const cartShipping = cartSubtotal === 0 
    ? 0 
    : cartSubtotal > 2000000 
      ? 0 
      : 50000;
  
  // Tax (TVA 18%)
  const cartTax = Math.round(cartSubtotal * 0.18);
  
  const cartTotal = cartSubtotal + cartShipping + cartTax;

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        cartCount,
        cartSubtotal,
        cartShipping,
        cartTax,
        cartTotal,
        isInitialized
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart doit être utilisé au sein de CartProvider');
  }
  return context;
}
