"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Separator } from "@/components/ui/separator";
import { MotionDiv } from "@/components/ui/motion";
import { useSelector } from "react-redux";
import { formatTimeToAMPM } from "@/lib/utils";
import { Facebook, Instagram, Linkedin, MapPin, Phone, Mail, Clock } from "lucide-react";

export default function Footer() {
  const settings = useSelector((state: any) => state.allSettings.config);
  const [outletAddress, setOutletAddress] = useState<string | null>(null);

  useEffect(() => {
    const fetchAddress = async () => {
      const stored = localStorage.getItem("user_outlet_preference");
      if (stored) {
        try {
          const parsed = JSON.parse(stored);
          if (parsed?.outlet?.address) {
            setOutletAddress(parsed.outlet.address);
            return;
          }
        } catch (e) {}
      }
      try {
        const res = await fetch("/api/outlets", { cache: "no-store" });
        if (res.ok) {
          const json = await res.json();
          const outlets = json?.data?.outlets || [];
          const curId = json?.data?.current_restaurant_id;
          const matched = outlets.find((o: any) => String(o.id) === String(curId)) || outlets[0];
          if (matched?.address) {
            setOutletAddress(matched.address);
          }
        }
      } catch (e) {}
    };
    fetchAddress();
  }, []);

  return (
    <footer className="w-full bg-cblack text-white/80 pt-16 pb-8 font-sans antialiased border-t border-border/30 food-pattern-bg">
      <MotionDiv
        className="container mx-auto px-6 md:px-12 lg:px-20"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8 mb-16">
          {/* Column 1: Logo & Description */}
          <div className="lg:col-span-4 flex flex-col gap-6">
            <div className="relative h-14 cursor-pointer flex items-center justify-start">
              {settings?.setting?.logo ? (
                <img
                  src={settings.setting.logo}
                  alt="Logo"
                  className="h-full w-auto object-contain"
                  style={{ display: "block", minWidth: "100px" }}
                />
              ) : (
                <h2 className="text-2xl font-black uppercase text-white tracking-wider">
                  {settings?.setting?.site_name || "Logo Here"}
                </h2>
              )}
            </div>
            <p className="text-xs leading-relaxed text-white/60 max-w-sm">
              {settings?.setting?.footer_text ||
                "Handcrafted stone-baked pizzas and sizzling flame-grilled kebabs made fresh to order with premium ingredients."}
            </p>
            <div className="flex items-center gap-4">
              <Link
                href={settings?.setting?.facebook_url || "#"}
                target="_blank"
                aria-label="Facebook"
                className="w-9 h-9 rounded-full bg-white/5 hover:bg-cyellow/20 border border-white/10 hover:border-cyellow/40 flex items-center justify-center text-white/70 hover:text-cyellow transition-all"
              >
                <Facebook className="w-4 h-4" />
              </Link>
              <Link
                href={settings?.setting?.linkedin_url || "#"}
                target="_blank"
                aria-label="Instagram"
                className="w-9 h-9 rounded-full bg-white/5 hover:bg-cyellow/20 border border-white/10 hover:border-cyellow/40 flex items-center justify-center text-white/70 hover:text-cyellow transition-all"
              >
                <Instagram className="w-4 h-4" />
              </Link>
              <Link
                href={settings?.setting?.instagram_url || "#"}
                target="_blank"
                aria-label="LinkedIn"
                className="w-9 h-9 rounded-full bg-white/5 hover:bg-cyellow/20 border border-white/10 hover:border-cyellow/40 flex items-center justify-center text-white/70 hover:text-cyellow transition-all"
              >
                <Linkedin className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Column 2: Working Hours */}
          <div className="lg:col-span-4 flex flex-col gap-5 lg:pl-8">
            <h3 className="text-sm font-black uppercase tracking-widest text-white flex items-center gap-2">
              <Clock className="w-4 h-4 text-cyellow" />
              Working Hours
            </h3>
            <div className="flex flex-col gap-2.5 text-xs text-white/75">
              {Array.isArray(settings?.available_times) &&
              settings.available_times.length > 0 ? (
                settings.available_times.map((time: any) => (
                  <div key={time.id} className="grid grid-cols-[120px_1fr] py-1 border-b border-white/5 last:border-0">
                    <span className="text-white/80 font-medium">
                      {time.day?.name || "Unknown"}
                    </span>
                    <span className="text-cyellow font-semibold">
                      {formatTimeToAMPM(time.start_time)} -{" "}
                      {formatTimeToAMPM(time.end_time)}
                    </span>
                  </div>
                ))
              ) : (
                <span className="text-white/60">
                  No working hours available
                </span>
              )}
            </div>
          </div>

          {/* Column 3: Contact Us */}
          <div className="lg:col-span-2 flex flex-col gap-5 min-w-0">
            <h3 className="text-sm font-black uppercase tracking-widest text-white">Contact Us</h3>
            <div className="flex flex-col gap-3 text-xs text-white/70 min-w-0">
              <p className="flex items-start gap-2">
                <MapPin className="w-3.5 h-3.5 text-cyellow shrink-0 mt-0.5" />
                <span className="break-words">
                  {settings?.setting?.restaurant?.address ||
                    outletAddress ||
                    "No address available"}
                </span>
              </p>
              <p className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-cyellow shrink-0" />
                <span>
                  {settings?.setting?.restaurant?.phone || "No phone available"}
                </span>
              </p>
              <p className="flex items-start gap-2 min-w-0">
                <Mail className="w-3.5 h-3.5 text-cyellow shrink-0 mt-0.5" />
                <span className="break-all">
                  {settings?.setting?.restaurant?.email || "No email available"}
                </span>
              </p>
            </div>
          </div>

          {/* Column 4: Links */}
          <div className="lg:col-span-2 flex flex-col gap-3 lg:items-start lg:pl-4 min-w-0">
            <div className="flex flex-col gap-2.5 text-xs text-white/70">
              <Link href="/" className="hover:text-cyellow transition-colors">
                Home
              </Link>
              <Link
                href="/about"
                className="hover:text-cyellow transition-colors"
              >
                About Us
              </Link>
              <Link
                href="/privacy-policy"
                className="hover:text-cyellow transition-colors"
              >
                Privacy Policy
              </Link>
              <Link
                href="/terms-and-conditions"
                className="hover:text-cyellow transition-colors"
              >
                Terms & Conditions
              </Link>
              <Link
                href="/terms-of-use"
                className="hover:text-cyellow transition-colors"
              >
                Terms of Use
              </Link>
              <Link
                href="/cookie-policy"
                className="hover:text-cyellow transition-colors"
              >
                Cookie Policy
              </Link>
            </div>
          </div>
        </div>

        {/* Footer Bottom */}
        <div className="w-full">
          <Separator className="bg-white/10 mb-6" />
          <p className="text-center text-xs text-white/40">Copyright 2026</p>
        </div>
      </MotionDiv>
    </footer>
  );
}
