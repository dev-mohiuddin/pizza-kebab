import Script from "next/script";
import { ReactNode } from "react";
import { fetchAllSettings, fetchRestaurantSettings } from "@/lib/api/server-settings";

export async function SettingsInitializer({ children }: { children: ReactNode }) {
  let settingsData = null;
  let restaurantSettingsData = null;
  
  try {
    const [config, settings] = await Promise.all([
      fetchAllSettings(),
      fetchRestaurantSettings().catch(() => null)
    ]);
    settingsData = config;
    restaurantSettingsData = settings;
  } catch (error) {
    settingsData = null;
    restaurantSettingsData = null;
  }
  
  const combinedSettings = {
    config: settingsData,
    restaurantSettings: restaurantSettingsData
  };
  
  const serializeSettings = (value: unknown) =>
    JSON.stringify(value === undefined ? null : value).replace(/</g, "\\u003c");

  return (
    <>
      <Script id="settings-data" strategy="beforeInteractive">
        {`window.__SETTINGS_DATA__ = ${serializeSettings(combinedSettings)}; console.log("Settings initialized (client):", window.__SETTINGS_DATA__);`}
      </Script>
      {children}
    </>
  );
}
