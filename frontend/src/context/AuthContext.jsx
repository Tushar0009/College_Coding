import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('codetrack_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('codetrack_token');
    if (!token) {
      setLoading(false);
      return;
    }
    api
      .get('/auth/me')
      .then((res) => {
        setUser(res.data);
        localStorage.setItem('codetrack_user', JSON.stringify(res.data));
      })
      .catch(() => {
        localStorage.removeItem('codetrack_token');
        localStorage.removeItem('codetrack_user');
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const saveSession = (authData) => {
    if (authData.token) {
      localStorage.setItem('codetrack_token', authData.token);
    }
    localStorage.setItem('codetrack_user', JSON.stringify(authData));
    setUser(authData);
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // ignore
    }
    localStorage.removeItem('codetrack_token');
    localStorage.removeItem('codetrack_user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, saveSession, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
