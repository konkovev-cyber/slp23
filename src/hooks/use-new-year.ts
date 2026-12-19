import { useCallback, useEffect, useState } from "react";
import { useContent } from "@/hooks/use-content";

const STORAGE_KEY = "new-year-decor";
const EVENT_NAME = "new-year-toggle";

export type SeasonalThemeSetting = "auto" | "new_year" | "off";

type SiteSettingsContent = {
  maintenance_mode?: boolean;
  seasonal_theme?: SeasonalThemeSetting;
};

export function isHolidaySeason(date: Date = new Date()): boolean {
  const month = date.getMonth(); // 0 = Jan, 11 = Dec
  const day = date.getDate();
  return month === 11 || (month === 0 && day <= 20);
}

export function resolveNewYearEnabled(
  setting: SeasonalThemeSetting,
  userPref: string | null,
  date: Date = new Date()
): boolean {
  if (setting === "off") return false;
  if (userPref === "on") return true;
  if (userPref === "off") return false;
  if (setting === "new_year") return true;
  return isHolidaySeason(date);
}

function getSavedUserPref(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(STORAGE_KEY);
}

export function useNewYear() {
  const { data: settingsRow } = useContent<SiteSettingsContent>("settings");
  const setting: SeasonalThemeSetting = settingsRow?.content?.seasonal_theme ?? "auto";
  const isSeasonalAvailable = setting !== "off";

  const [userPref, setUserPref] = useState<string | null>(getSavedUserPref);

  useEffect(() => {
    const handleSync = (e: Event) => {
      const detail = (e as CustomEvent<string | null>).detail;
      setUserPref(detail ?? null);
    };
    window.addEventListener(EVENT_NAME, handleSync);
    return () => window.removeEventListener(EVENT_NAME, handleSync);
  }, []);

  const isNewYearEnabled = resolveNewYearEnabled(setting, userPref);

  const toggleNewYear = useCallback(() => {
    setUserPref((prevPref) => {
      const currentlyEnabled = resolveNewYearEnabled(setting, prevPref);
      const nextPref = currentlyEnabled ? "off" : "on";
      localStorage.setItem(STORAGE_KEY, nextPref);
      window.dispatchEvent(new CustomEvent<string | null>(EVENT_NAME, { detail: nextPref }));
      return nextPref;
    });
  }, [setting]);

  return { isNewYearEnabled, isSeasonalAvailable, toggleNewYear };
}
