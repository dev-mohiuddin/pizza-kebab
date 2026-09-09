"use client";

import { useEffect, useRef } from "react";
import { useAppDispatch } from "@/lib/hooks";
import { setConfig } from "@/redux/slices/all-settings-slice";

export function SettingsHydrator() {
  const dispatch = useAppDispatch();
  const isInitialized = useRef(false);

  useEffect(() => {
    if (isInitialized.current) return;

    let attempts = 0;
    const maxAttempts = 60; // ~3 seconds assuming 50ms interval
    let intervalId: number;

    const tryHydrate = () => {
      const settingsData = (window as any).__SETTINGS_DATA__;

      if (settingsData !== undefined) {
        dispatch(setConfig(settingsData));
        isInitialized.current = true;
        clearInterval(intervalId);
        return;
      }

      attempts += 1;
      if (attempts >= maxAttempts) {
        console.warn("SettingsHydrator: timeout waiting for settings script; dispatching null.");
        dispatch(setConfig(null));
        isInitialized.current = true;
        clearInterval(intervalId);
      }
    };

    tryHydrate();
    intervalId = window.setInterval(tryHydrate, 50);

    return () => clearInterval(intervalId);
  }, [dispatch]);

  return null;
}
