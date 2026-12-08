import { createContext, useCallback, useContext, useMemo, useState } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('swiftparcel-token'));
  const [customer, setCustomer] = useState(() => {
    try { return JSON.parse(localStorage.getItem('swiftparcel-user') || 'null'); }
    catch { return null; }
  });
  const role = customer?.role || null;

  const login = useCallback((newToken, user) => {
    localStorage.setItem('swiftparcel-token', newToken);
    localStorage.setItem('swiftparcel-user', JSON.stringify(user));
    setToken(newToken);
    setCustomer(user);
  }, []);
  const logout = useCallback(() => {
    localStorage.removeItem('swiftparcel-token');
    localStorage.removeItem('swiftparcel-user');
    setToken(null);
    setCustomer(null);
  }, []);

  const value = useMemo(() => ({ customer, token, role, login, logout }), [customer, token, role]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
}
