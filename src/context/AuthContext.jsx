// =========================================================
// AuthContext — who is signed in (mock session in localStorage).
// =========================================================
import React, { createContext, useContext, useState } from 'react';
import { currentSession, logout as doLogout } from '../services/userService.js';

const AuthCtx = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(currentSession);
  const value = {
    user,
    setUser,
    logout: () => { doLogout(); setUser(null); },
  };
  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
}

export function useAuth() { return useContext(AuthCtx); }
