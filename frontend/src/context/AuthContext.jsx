import { createContext, useContext, useState, useEffect } from 'react';
import API from '../api/axios';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchUser = async () => {
    try {
      const { data } = await API.get('/auth/me/');
      setUser(data);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const tokens = JSON.parse(localStorage.getItem('tokens') || '{}');
    if (tokens.access) {
      fetchUser();
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (username, password) => {
    const { data } = await API.post('/auth/login/', { username, password });
    localStorage.setItem('tokens', JSON.stringify(data));
    await fetchUser();
    return data;
  };

  const register = async (username, email, password) => {
    await API.post('/auth/register/', { username, email, password });
    return login(username, password);
  };

  const logout = () => {
    localStorage.removeItem('tokens');
    setUser(null);
  };

  const updateProfile = (profile) => {
    setUser((prev) => ({ ...prev, profile }));
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, fetchUser, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
