"use client";

import React from "react";
import { newsLetterBg } from "@/public";
import { useSelector } from "react-redux";

export default function NewsletterSection() {
  const settings = useSelector((state: any) => state.allSettings.config);
  const hasReservation = settings?.has_reservation === true;

  if (!hasReservation) {
    return null;
  }

  return (
    <section className="relative w-full h-[200px] sm:h-[260px] md:h-[320px] flex items-center justify-center overflow-hidden">
      {/* Background Image Banner Only */}
      <div className="absolute inset-0 z-0">
        <img
          src={settings?.setting?.news_letter_banner || newsLetterBg.src}
          alt="Newsletter Background"
          className="w-full h-full object-cover brightness-90"
        />
        <div className="absolute inset-0 bg-black/20" />
      </div>
    </section>
  );
}
