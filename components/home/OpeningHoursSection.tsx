"use client";
import React from "react";
import { Button } from "@/components/ui/button";
import { openingBg } from "@/public";
import { useSelector } from "react-redux";
import { formatTimeToAMPM } from "@/lib/utils";
import { Clock, Phone, ChevronRight } from "lucide-react";
import { useRouter } from "next/navigation";

const DAY_ORDER = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

export default function OpeningHoursSection() {
  const router = useRouter();
  const settings = useSelector((state: any) => state.allSettings.config);

  const grouped: Record<string, any[]> = {};
  if (Array.isArray(settings?.available_times)) {
    settings.available_times.forEach((t: any) => {
      const d = t.day?.name || `Day ${t.day_id}`;
      (grouped[d] = grouped[d] || []).push(t);
    });
  }
  const scheduleDays = DAY_ORDER.filter((d) => grouped[d]);

  return (
    <section className="relative w-full min-h-[580px] flex items-center overflow-hidden bg-background dark:bg-cblack transition-colors duration-300">
      {/* Background Banner with Light / Dark Adaptive Overlay */}
      <div className="absolute inset-0 z-0">
        <img
          src={settings?.setting?.opening_hours_banner || openingBg.src}
          alt="Restaurant opening hours"
          className="w-full h-full object-cover opacity-60 dark:opacity-50 dark:brightness-60 scale-105 transition-all duration-700"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/65 via-black/50 to-black/35 dark:from-cblack/90 dark:via-cblack/75 dark:to-cblack/50 transition-colors duration-300" />
      </div>

      {/* Decorative Warm Ambient Glow */}
      <div className="absolute top-1/2 left-10 w-96 h-96 bg-cyellow/10 rounded-full blur-3xl pointer-events-none" />

      {/* Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 md:px-12 lg:px-16 py-20 md:py-28 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
        {/* Left: Heading + CTAs */}
        <div className="lg:col-span-6 text-left">
          <div className="flex items-center gap-3 mb-5">
            <div className="h-px w-8 bg-cyellow" />
            <span className="text-cyellow font-black text-xs uppercase tracking-[0.25em]">
              VISIT OUR RESTAURANT & GRILL
            </span>
          </div>
          <h2 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-black uppercase leading-[1.04] text-white mb-8 tracking-tight drop-shadow-md">
            Oven, Grill & Dine-In
            <br />
            <span className="text-gradient-orange">Opening Hours</span>
          </h2>
          <div className="flex flex-wrap gap-4 sm:gap-5">
            <Button
              onClick={() => router.push("/menu")}
              className="bg-cyellow hover:bg-cyellow/90 text-cblack font-black px-8 py-5 text-sm uppercase tracking-widest rounded-full shadow-pizza transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
            >
              Order Online Now
              <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
            <Button
              onClick={() => router.push("/contact")}
              variant="ghost"
              className="text-white hover:text-cyellow hover:bg-white/15 font-bold text-sm uppercase tracking-widest px-7 py-5 rounded-full border border-white/30 backdrop-blur-md bg-white/10 dark:bg-white/5 cursor-pointer"
            >
              <Phone className="w-4 h-4 mr-2 text-cyellow" />
              CONTACT US
            </Button>
          </div>
        </div>

        {/* Right: Glassmorphic Schedule Card */}
        <div className="lg:col-span-6 flex justify-center lg:justify-end">
          <div className="w-full max-w-md bg-card/95 dark:bg-cblack/80 backdrop-blur-md p-8 sm:p-10 rounded-3xl border border-border/60 dark:border-white/10 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-cyellow/10 rounded-full blur-2xl pointer-events-none" />

            <div className="flex items-center gap-3 mb-6 relative z-10">
              <div className="w-10 h-10 rounded-xl bg-cyellow/15 border border-cyellow/30 flex items-center justify-center text-cyellow">
                <Clock className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-black uppercase tracking-wider text-foreground dark:text-white">
                Store Hours & Schedule
              </h3>
            </div>

            {scheduleDays.length > 0 ? (
              <div className="space-y-3 relative z-10">
                {scheduleDays.map((d) => (
                  <div
                    key={d}
                    className="flex items-center justify-between py-2.5 border-b border-border/40 dark:border-white/8 last:border-0"
                  >
                    <span className="text-sm font-bold text-foreground/80 dark:text-white/80 uppercase tracking-wide">
                      {d}
                    </span>
                    <div className="text-right">
                      {grouped[d].map((r, i) => (
                        <span
                          key={i}
                          className="block text-xs font-black text-cyellow tracking-wider"
                        >
                          {formatTimeToAMPM(r.start_time)} –{" "}
                          {formatTimeToAMPM(r.end_time)}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-3 relative z-10">
                {[
                  ["Mon - Fri", "11:00 AM - 11:00 PM"],
                  ["Sat - Sun", "11:00 AM - Midnight"],
                ].map(([d, t]) => (
                  <div
                    key={d}
                    className="flex items-center justify-between py-2.5 border-b border-border/40 dark:border-white/8 last:border-0"
                  >
                    <span className="text-sm font-bold text-foreground/80 dark:text-white/80 uppercase tracking-wide">
                      {d}
                    </span>
                    <span className="text-xs font-black text-cyellow tracking-wider">
                      {t}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
