'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Auto load session on mount
  useEffect(() => {
    const savedUser = localStorage.getItem('bs_user');
    if (savedUser) {
      try {
        const parsedUser = JSON.parse(savedUser);
        setUser(parsedUser);
        fetchUserOrders(parsedUser.email);
      } catch (e) {
        console.error("Erreur lors de la restauration de la session :", e);
      }
    }
    setLoading(false);
  }, []);

  const fetchUserOrders = async (email) => {
    try {
      const response = await fetch(`/api/orders?email=${encodeURIComponent(email)}`);
      if (response.ok) {
        const data = await response.json();
        setOrders(data);
      }
    } catch (e) {
      console.error("Erreur lors du chargement des commandes :", e);
    }
  };

  const login = async (email, password) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'login', email, password })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Identifiants invalides');
      }

      setUser(data.user);
      localStorage.setItem('bs_user', JSON.stringify(data.user));
      await fetchUserOrders(data.user.email);
      setLoading(false);
      return data.user;
    } catch (err) {
      setLoading(false);
      setError(err.message);
      throw err;
    }
  };

  const register = async (name, email, phone, password) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'register', name, email, phone, password })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Erreur lors de l\'inscription');
      }

      setUser(data.user);
      localStorage.setItem('bs_user', JSON.stringify(data.user));
      setOrders([]);
      setLoading(false);
      return data.user;
    } catch (err) {
      setLoading(false);
      setError(err.message);
      throw err;
    }
  };

  const loginWithGoogle = async (name, email) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'google-login', name, email })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Erreur lors de la connexion Google');
      }

      setUser(data.user);
      localStorage.setItem('bs_user', JSON.stringify(data.user));
      await fetchUserOrders(data.user.email);
      setLoading(false);
      return data.user;
    } catch (err) {
      setLoading(false);
      setError(err.message);
      throw err;
    }
  };

  const logout = () => {
    setUser(null);
    setOrders([]);
    localStorage.removeItem('bs_user');
  };

  const refreshOrders = async () => {
    if (user) {
      await fetchUserOrders(user.email);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        orders,
        loading,
        error,
        login,
        register,
        loginWithGoogle,
        logout,
        refreshOrders
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth doit être utilisé au sein de AuthProvider');
  }
  return context;
}
