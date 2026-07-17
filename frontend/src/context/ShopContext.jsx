import React, { createContext, useContext, useMemo, useState } from 'react';
import { api } from '../services/api.js';

const ShopContext = createContext(null);

export function ShopProvider({ children }) {
  const [cart, setCart] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('shoppingzone_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('shoppingzone_user_token') || '');

  async function login(payload) {
    const data = await api.login(payload);
    localStorage.setItem('shoppingzone_user_token', data.token);
    localStorage.setItem('shoppingzone_user', JSON.stringify(data.user));
    setToken(data.token);
    setUser(data.user);
    return data;
  }

  async function register(payload) {
    const data = await api.register(payload);
    localStorage.setItem('shoppingzone_user_token', data.token);
    localStorage.setItem('shoppingzone_user', JSON.stringify(data.user));
    setToken(data.token);
    setUser(data.user);
    return data;
  }

  function logout() {
    localStorage.removeItem('shoppingzone_user_token');
    localStorage.removeItem('shoppingzone_user');
    setToken('');
    setUser(null);
  }

  function addToCart(product, qty = 1) {
    setCart((current) => {
      const found = current.find((item) => item.id === product.id);
      if (found) return current.map((item) => item.id === product.id ? { ...item, qty: item.qty + qty } : item);
      return [...current, { ...product, qty }];
    });
    setDrawerOpen(true);
  }

  function updateQty(id, qty) {
    if (qty <= 0) return removeFromCart(id);
    setCart((current) => current.map((item) => item.id === id ? { ...item, qty } : item));
  }

  function removeFromCart(id) {
    setCart((current) => current.filter((item) => item.id !== id));
  }

  function clearCart() {
    setCart([]);
  }

  function toggleWishlist(product) {
    setWishlist((current) => current.some((item) => item.id === product.id)
      ? current.filter((item) => item.id !== product.id)
      : [...current, product]);
  }

  const cartTotal = useMemo(() => cart.reduce((sum, item) => sum + item.price * item.qty, 0), [cart]);
  const cartCount = useMemo(() => cart.reduce((sum, item) => sum + item.qty, 0), [cart]);

  return (
    <ShopContext.Provider value={{ cart, wishlist, drawerOpen, setDrawerOpen, addToCart, updateQty, removeFromCart, clearCart, toggleWishlist, cartTotal, cartCount, user, token, login, register, logout }}>
      {children}
    </ShopContext.Provider>
  );
}

export function useShop() {
  return useContext(ShopContext);
}
