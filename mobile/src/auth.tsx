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
  const [token, setToken] = useState(DEV_TOKEN);
  const [isGuest, setIsGuest] = useState(false);

  const value = useMemo(
    () => ({
      token,
      isGuest,
      enterApp: () => {
        setToken(DEV_TOKEN);
        setIsGuest(false);
      },
      signOut: () => {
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
