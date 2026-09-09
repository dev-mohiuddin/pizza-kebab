"use client";

import { usePathname } from "next/navigation";
import NoticePopup from "./notice-popup";
import OutletPopup from "./pick-location";
import { CookieConsentBanner } from "../common/cookie-consent-banner";

export function GlobalPopups() {
  const pathname = usePathname();
  
  // Do not render global popups on QR pages because they have a high z-index layout 
  // that covers them, but the popups' focus traps disable pointer events globally,
  // making the QR page unclickable.
  if (pathname?.startsWith("/qr/")) {
    return null;
  }
  
  return (
    <>
      <CookieConsentBanner />
      <NoticePopup />
      <OutletPopup />
    </>
  );
}
