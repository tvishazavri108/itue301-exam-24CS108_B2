import { createContext, useContext, useState } from 'react';

const AUTH_STORAGE_KEY = 'medislot_auth';

const AuthContext = createContext(null);

function readStoredAuth() {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return { user: null, token: null, role: null };
    const parsed = JSON.parse(raw);
    return {
      user: parsed.user || null,
      token: parsed.token || null,
      role: parsed.role || parsed.user?.role || null,
    };
  } catch {
    return { user: null, token: null, role: null };
  }
}

export function AuthProvider({ children }) {
  const initial = readStoredAuth();
  const [user, setUser] = useState(initial.user);
  const [token, setToken] = useState(initial.token);
  const [role, setRole] = useState(initial.role);

  function login(userData, authToken) {
    const nextRole = userData?.role || null;
    setUser(userData);
    setToken(authToken);
    setRole(nextRole);
    localStorage.setItem(
      AUTH_STORAGE_KEY,
      JSON.stringify({ user: userData, token: authToken, role: nextRole })
    );
  }

  function logout() {
    setUser(null);
    setToken(null);
    setRole(null);
    localStorage.removeItem(AUTH_STORAGE_KEY);
  }

  return (
    <AuthContext.Provider value={{ user, token, role, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
}
