"use client";

import React from "react";
import { contactBg } from "@/public";
import { Card, CardContent } from "@/components/ui/card";
import { Mail, PhoneCall, MapPin } from "lucide-react";
import { MotionDiv, MotionSection } from "@/components/ui/motion";
import {
  pageTransition,
  staggerContainer,
  cardHover,
  textReveal,
} from "@/lib/animation-variants";
import { useSelector } from "react-redux";

export default function ContactContent() {
  const settings = useSelector((state: any) => state.allSettings.config);

  const contactTiles = [
    {
      label: "Email Address",
      detail: settings?.setting?.contact_email || "No email available",
      Icon: Mail,
    },
    {
      label: "Call Our Restaurant",
      detail: settings?.setting?.contact_phone || "No phone available",
      Icon: PhoneCall,
    },
    {
      label: "Visit Our Restaurant",
      detail: settings?.setting?.contact_address || "No address available",
      Icon: MapPin,
    },
  ];

  return (
    <MotionDiv
      initial="hidden"
      animate="visible"
      exit="exit"
      variants={pageTransition}
      className="w-full bg-background text-foreground font-sans food-pattern-bg"
    >
      {/* Hero Header Banner */}
      <div
        className="relative w-full h-[50vh] bg-cover bg-center"
        style={{
          backgroundImage: `url(${settings?.setting?.hero_section_banner || contactBg.src})`,
        }}
      >
        <div className="absolute inset-0 bg-black/45 dark:bg-black/75 transition-colors duration-300" />
        <MotionDiv
          variants={textReveal}
          className="relative px-4 z-10 flex flex-col items-center justify-center h-full text-white text-center"
        >
          <h1 className="text-4xl md:text-5xl xl:text-6xl font-black uppercase tracking-tight">
            Contact Us
          </h1>
          <p className="mt-3 text-base sm:text-lg text-white/80 max-w-lg">
            Have questions about our menu, pizza & kebab catering, party reservations, or delivery? We&apos;d love to hear from you!
          </p>
        </MotionDiv>
      </div>

      <MotionSection variants={staggerContainer} className="py-16 md:py-24 px-4 max-w-7xl mx-auto">
        <MotionDiv variants={textReveal} className="mb-12 text-center">
          <div className="flex items-center justify-center gap-3 mb-3">
            <div className="h-px w-8 bg-cyellow" />
            <span className="text-cyellow font-black text-xs uppercase tracking-widest">
              GET IN TOUCH
            </span>
            <div className="h-px w-8 bg-cyellow" />
          </div>
          <h2 className="text-3xl sm:text-4xl font-black uppercase tracking-tight text-foreground">
            Contact & Catering Support
          </h2>
        </MotionDiv>

        {/* Dynamic Contact Tiles */}
        <MotionDiv variants={textReveal} className="w-full flex justify-center">
          <Card className="max-w-5xl w-full bg-card border border-border/60 text-card-foreground rounded-3xl shadow-2xl overflow-hidden">
            <CardContent className="py-10 md:py-14 w-full">
              <MotionDiv
                variants={staggerContainer}
                className="grid grid-cols-1 md:grid-cols-3 gap-8 justify-center items-center"
              >
                {contactTiles.map((item) => (
                  <MotionDiv
                    key={item.label}
                    variants={cardHover}
                    className="w-full flex flex-col justify-center items-center gap-3 p-6 rounded-2xl bg-secondary/30 border border-border/40 hover:border-cyellow/40 hover:shadow-pizza transition-all duration-300 text-center"
                    whileHover="hover"
                  >
                    <div className="h-14 w-14 rounded-2xl bg-cyellow/15 border border-cyellow/30 justify-center items-center flex text-cyellow shadow-sm">
                      <item.Icon className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="font-black text-lg sm:text-xl uppercase tracking-wide text-foreground mb-1">
                        {item.label}
                      </h3>
                      <p className="text-sm font-medium text-muted-foreground">{item.detail}</p>
                    </div>
                  </MotionDiv>
                ))}
              </MotionDiv>
            </CardContent>
          </Card>
        </MotionDiv>
      </MotionSection>
    </MotionDiv>
  );
}
