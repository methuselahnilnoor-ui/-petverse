import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiRequest } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authModal, setAuthModal] = useState(null);

  const refreshUser = useCallback(async () => {
    try {
      const data = await apiRequest('/auth/me');
      setUser(data.user);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = async (identifier, password) => {
    const data = await apiRequest('/auth/login', {
      method: 'POST',
      body: { identifier, password },
    });
    setUser(data.user);
    setAuthModal(null);
    return data.user;
  };

  const register = async (username, email, password, confirmPassword) => {
    const data = await apiRequest('/auth/register', {
      method: 'POST',
      body: { username, email, password, confirmPassword },
    });
    setUser(data.user);
    setAuthModal(null);
    return data.user;
  };

  const logout = async () => {
    await apiRequest('/auth/logout', { method: 'POST' });
    setUser(null);
  };

  const toggleFavorite = async (petId) => {
    const data = await apiRequest(`/users/favorites/${petId}`, {
      method: 'POST',
    });
    setUser((prev) =>
      prev
        ? {
            ...prev,
            favorites: data.favorites,
          }
        : prev
    );
    return data;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        loading,
        authModal,
        openLogin: () => setAuthModal('login'),
        openRegister: () => setAuthModal('register'),
        closeAuthModal: () => setAuthModal(null),
        login,
        register,
        logout,
        refreshUser,
        toggleFavorite,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
