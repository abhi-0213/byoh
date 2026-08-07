"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { LocationPreference } from "@/types/vendor-discovery";
import { vendorDiscoveryService } from "@/services";
import { useApiToken } from "@/hooks/use-api-token";

const STORAGE_KEY = "byoh_user_location";

const DEFAULT: LocationPreference = {
  latitude: 17.385044,
  longitude: 78.486671,
  city: "Hyderabad",
  area: "",
  pin_code: "",
  source: "manual",
};

function readStored(): LocationPreference | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as LocationPreference) : null;
  } catch {
    return null;
  }
}

function writeStored(loc: LocationPreference) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(loc));
}

function locationsEqual(a: LocationPreference, b: LocationPreference) {
  return (
    a.latitude === b.latitude &&
    a.longitude === b.longitude &&
    a.city === b.city &&
    a.area === b.area &&
    a.pin_code === b.pin_code &&
    a.source === b.source
  );
}

type LocationContextValue = {
  location: LocationPreference;
  loading: boolean;
  gpsDenied: boolean;
  showPicker: boolean;
  setShowPicker: (open: boolean) => void;
  requestGps: () => void;
  setManualLocation: (city: string, area: string, pinCode: string) => void;
};

const LocationContext = createContext<LocationContextValue | null>(null);

export function UserLocationProvider({ children }: { children: React.ReactNode }) {
  const { getApiToken, isLoaded } = useApiToken();
  const getApiTokenRef = useRef(getApiToken);
  getApiTokenRef.current = getApiToken;

  const [location, setLocation] = useState<LocationPreference>(() => readStored() ?? DEFAULT);
  const [loading, setLoading] = useState(() => typeof window === "undefined" || !readStored());
  const [gpsDenied, setGpsDenied] = useState(false);
  const [showPicker, setShowPicker] = useState(false);
  const syncedApiRef = useRef(false);

  const syncToApi = useCallback(async (next: LocationPreference) => {
    const token = await getApiTokenRef.current();
    if (!token) return;
    try {
      await vendorDiscoveryService.updateLocation(
        {
          latitude: next.latitude ?? undefined,
          longitude: next.longitude ?? undefined,
          city: next.city,
          area: next.area,
          pin_code: next.pin_code,
          source: next.source,
        },
        token
      );
    } catch {
      // local storage is the fallback
    }
  }, []);

  const applyLocation = useCallback(
    async (next: LocationPreference, options?: { persist?: boolean; syncApi?: boolean }) => {
      const persist = options?.persist ?? true;
      const syncApi = options?.syncApi ?? true;

      setLocation((prev) => (locationsEqual(prev, next) ? prev : next));
      if (persist) writeStored(next);
      if (syncApi && isLoaded) await syncToApi(next);
    },
    [isLoaded, syncToApi]
  );

  const requestGps = useCallback(() => {
    if (typeof window === "undefined" || !navigator.geolocation) {
      setGpsDenied(true);
      setShowPicker(true);
      setLoading(false);
      return;
    }

    setLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        void applyLocation({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          city: "Hyderabad",
          area: "",
          pin_code: "",
          source: "gps",
        }).finally(() => {
          setGpsDenied(false);
          setShowPicker(false);
          setLoading(false);
        });
      },
      () => {
        setGpsDenied(true);
        setShowPicker(true);
        setLoading(false);
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 300000 }
    );
  }, [applyLocation]);

  useEffect(() => {
    if (readStored()) return;
    requestGps();
    // Run once on mount when no saved location exists.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!isLoaded || syncedApiRef.current) return;
    syncedApiRef.current = true;
    const stored = readStored();
    if (stored) void syncToApi(stored);
  }, [isLoaded, syncToApi]);

  const setManualLocation = useCallback(
    (city: string, area: string, pinCode: string) => {
      void applyLocation({
        ...DEFAULT,
        city,
        area,
        pin_code: pinCode,
        source: "manual",
      }).finally(() => setShowPicker(false));
    },
    [applyLocation]
  );

  const value = useMemo(
    () => ({
      location,
      loading,
      gpsDenied,
      showPicker,
      setShowPicker,
      requestGps,
      setManualLocation,
    }),
    [location, loading, gpsDenied, showPicker, requestGps, setManualLocation]
  );

  return <LocationContext.Provider value={value}>{children}</LocationContext.Provider>;
}

export function useUserLocation() {
  const ctx = useContext(LocationContext);
  if (!ctx) {
    throw new Error("useUserLocation must be used within UserLocationProvider");
  }
  return ctx;
}

export function useLocationQueryKey(location: LocationPreference) {
  return useMemo(
    () => ({
      lat: location.latitude ?? undefined,
      lng: location.longitude ?? undefined,
      city: location.city,
      area: location.area || undefined,
      pin_code: location.pin_code || undefined,
    }),
    [location.latitude, location.longitude, location.city, location.area, location.pin_code]
  );
}
