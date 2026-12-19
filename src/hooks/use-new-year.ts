import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "new-year-decor";
const EVENT_NAME = "new-year-toggle";

function isHolidaySeason(): boolean {
  const now = new Date();
  const month = now.getMonth(); // 0 = Jan, 11 = Dec
  const day = now.getDate();
  return month === 11 || (month === 0 && day <= 20);
}

function getInitialState(): boolean {
  if (typeof window === "undefined") return false;
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved === "on") return true;
  if (saved === "off") return false;
  return isHolidaySeason();
}

export function useNewYear() {
  const [isNewYearEnabled, setIsNewYearEnabled] = useState<boolean>(getInitialState);

  useEffect(() => {
    const handleSync = (e: Event) => {
      const detail = (e as CustomEvent<boolean>).detail;
      if (typeof detail === "boolean") {
        setIsNewYearEnabled(detail);
      }
    };
    window.addEventListener(EVENT_NAME, handleSync);
    return () => window.removeEventListener(EVENT_NAME, handleSync);
  }, []);

  const toggleNewYear = useCallback(() => {
    setIsNewYearEnabled((prev) => {
      const next = !prev;
      localStorage.setItem(STORAGE_KEY, next ? "on" : "off");
      window.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: next }));
      return next;
    });
  }, []);

  return { isNewYearEnabled, toggleNewYear };
}
