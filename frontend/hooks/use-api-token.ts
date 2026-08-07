"use client";

import { useCallback, useRef } from "react";
import { useAuth } from "@clerk/nextjs";

export function useApiToken() {
  const { getToken, isLoaded, isSignedIn } = useAuth();
  const getTokenRef = useRef(getToken);
  getTokenRef.current = getToken;

  const getApiToken = useCallback(async (): Promise<string | null> => {
    if (!isLoaded) {
      return null;
    }

    if (isSignedIn) {
      try {
        const token = await getTokenRef.current();
        if (token) return token;
      } catch {
        // fall through to dev token in development
      }
    }

    if (process.env.NODE_ENV === "development") {
      return "dev-token";
    }

    return null;
  }, [isLoaded, isSignedIn]);

  return { getApiToken, isLoaded, isSignedIn };
}
