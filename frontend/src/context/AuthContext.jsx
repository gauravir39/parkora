import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('parkora_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('parkora_token') || null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function verifyUser() {
      if (token) {
        try {
          const res = await api.getMe();
          setUser(res.user);
          localStorage.setItem('parkora_user', JSON.stringify(res.user));
        } catch (err) {
          console.warn('Session expired or invalid token');
          logout();
        }
      }
      setLoading(false);
    }
    verifyUser();
  }, [token]);

  const login = async (email, password) => {
    const res = await api.login({ email, password });
    localStorage.setItem('parkora_token', res.token);
    localStorage.setItem('parkora_user', JSON.stringify(res.user));
    sessionStorage.removeItem('parkora_about_cards_played');
    setToken(res.token);
    setUser(res.user);
    return res;
  };

  const register = async (formData) => {
    const res = await api.register(formData);
    localStorage.setItem('parkora_token', res.token);
    localStorage.setItem('parkora_user', JSON.stringify(res.user));
    setToken(res.token);
    setUser(res.user);
    return res;
  };

  const logout = () => {
    localStorage.removeItem('parkora_token');
    localStorage.removeItem('parkora_user');
    setToken(null);
    setUser(null);
  };

  const isCarOwner = user?.role === 'car_owner';
  const isSpaceOwner = user?.role === 'space_owner' || user?.role === 'admin';

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        register,
        logout,
        isAuthenticated: !!user,
        isCarOwner,
        isSpaceOwner,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
