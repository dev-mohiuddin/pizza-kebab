"use client";

import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { X } from "lucide-react";

export function CookieConsentBanner() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const passedCookie = params.get("cookieAccepted");
      if (passedCookie === "true") {
        localStorage.setItem("cookieAccepted", "true");
        try {
          const newUrl = new URL(window.location.href);
          newUrl.searchParams.delete("cookieAccepted");
          window.history.replaceState({}, "", newUrl.toString());
        } catch (e) {
          console.error("Failed to update URL search parameters:", e);
        }
      }
    }

    const hasAccepted = localStorage.getItem("cookieAccepted");
    if (hasAccepted !== "true") {
      setIsVisible(true);
    }
  }, []);

  const handleAccept = () => {
    localStorage.setItem("cookieAccepted", "true");
    setIsVisible(false);
  };

  if (!isVisible) return null;

  return createPortal(
    <div
      className="fixed bottom-3 left-3 right-3 z-200 md:max-w-md lg:max-w-lg md:left-auto md:right-6 pointer-events-auto"
      style={{ zIndex: 99999 }}
    >
      <Card className="border border-border/60 shadow-2xl bg-card/95 backdrop-blur-md rounded-2xl">
        <CardContent className="p-3 sm:p-6">
          <div className="flex justify-between items-start gap-2 sm:gap-4">
            <div className="space-y-2 sm:space-y-3">
              <h3 className="text-sm sm:text-lg font-bold">Cookie Policy</h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                We use cookies to improve your experience, analyze traffic, and
                remember your cart items. By continuing, you agree to our{" "}
                <Link
                  href="/cookie-policy"
                  className="text-cyellow hover:underline font-medium"
                >
                  Cookie Policy
                </Link>
                .
              </p>
              <div className="flex flex-col sm:flex-row gap-2 pt-1 sm:pt-2">
                <Button
                  onClick={handleAccept}
                  className="bg-cyellow hover:bg-cyellow/90 text-cblack font-black uppercase tracking-wider rounded-full shadow-pizza h-9 sm:h-10 text-xs sm:text-sm px-5"
                >
                  Accept All
                </Button>
                <Link href="/privacy-policy" className="w-full sm:w-auto">
                  <Button variant="outline" className="w-full h-8 sm:h-auto text-xs sm:text-sm">
                    Learn More
                  </Button>
                </Link>
              </div>
            </div>
            <button
              onClick={() => setIsVisible(false)}
              className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors shrink-0"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </CardContent>
      </Card>
    </div>,
    document.body
  );
}
