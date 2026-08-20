import React, { createContext, useContext, useMemo, useState } from 'react';
import { DEV_TOKEN } from './services';

type AuthContextValue = {
  token: string;
  isGuest: boolean;
  enterApp: () => void;
  signOut: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  // Mirror web: start signed-out until Sign In / Sign Up
  const [isGuest, setIsGuest] = useState(true);
  const [token, setToken] = useState('');

  const value = useMemo(
    () => ({
      token: token || DEV_TOKEN,
      isGuest,
      enterApp: () => {
        setToken(DEV_TOKEN);
        setIsGuest(false);
      },
      signOut: () => {
        setToken('');
        setIsGuest(true);
      },
    }),
    [token, isGuest],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
