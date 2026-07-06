"use client";

import { useEffect, useMemo, useState } from "react";

export function useLocalStorageState<T>(key: string, initialValue: T) {
  const [value, setValue] = useState<T>(initialValue);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(key);
      if (stored) {
        setValue(JSON.parse(stored) as T);
      }
    } finally {
      setIsHydrated(true);
    }
  }, [key]);

  useEffect(() => {
    if (!isHydrated) return;
    window.localStorage.setItem(key, JSON.stringify(value));
  }, [isHydrated, key, value]);

  return useMemo(
    () => [value, setValue, isHydrated] as const,
    [value, isHydrated]
  );
}
