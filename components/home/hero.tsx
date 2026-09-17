"use client";

import React from "react";
import { heroBg } from "@/public";
import { MotionDiv, MotionH1, MotionP } from "@/components/ui/motion";
import { fadeInUp, staggerContainer } from "@/lib/animation-variants";
import { useSelector } from "react-redux";
import { useRouter } from "next/navigation";
import {
  UtensilsCrossed,
  CalendarDays,
  Flame,
  Clock,
  ChevronRight,
  ChefHat,
  Award,
} from "lucide-react";

function Hero() {
  const router = useRouter();
  const settings = useSelector((state: any) => state.allSettings.config);

  const heroImageSrc = settings?.setting?.hero_section_banner || heroBg.src;

  return (
    <section className="relative w-full min-h-[90vh] lg:min-h-[94vh] flex items-center justify-center overflow-hidden bg-background dark:bg-cblack food-pattern-bg transition-colors duration-300">
      {/* Background Hero Image - Full Coverage across entire Hero */}
      <div
        className="absolute inset-0 bg-cover bg-center opacity-55 dark:opacity-40 scale-105 transition-all duration-700"
        style={{ backgroundImage: `url(${heroImageSrc})` }}
      />
      {/* Black Overlay: Soft black overlay in Light Mode, deeper black in Dark Mode */}
      <div className="absolute inset-0 bg-gradient-to-r from-black/65 via-black/50 to-black/35 dark:from-black/92 dark:via-black/78 dark:to-black/60 transition-colors duration-300" />

      {/* Decorative Warm Ambient Glows */}
      <div className="absolute top-1/4 left-1/10 w-96 h-96 bg-cyellow/10 dark:bg-cyellow/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-1/10 w-[450px] h-[450px] bg-cyellow/5 dark:bg-cyellow/10 rounded-full blur-3xl pointer-events-none" />

      {/* Main Hero Content Stage */}
      <MotionDiv
        className="relative z-10 w-full max-w-7xl mx-auto px-5 sm:px-8 md:px-12 lg:px-16 py-28 md:py-32 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center"
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
      >
        {/* LEFT COLUMN: Text & CTAs (7 Cols) */}
        <div className="lg:col-span-7 flex flex-col items-start justify-center text-left">
          {/* Eyebrow Pill Badge */}
          <MotionDiv variants={fadeInUp} className="mb-6">
            <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full border border-cyellow/40 bg-cyellow/10 dark:bg-cyellow/15 backdrop-blur-md">
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyellow opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-cyellow" />
              </span>
              <span className="text-cyellow text-xs font-black uppercase tracking-[0.22em]">
                🍕 WOOD-FIRED PIZZA & SIZZLING KEBABS 🍢
              </span>
            </div>
          </MotionDiv>

          {/* Master Headline */}
          <MotionH1
            variants={fadeInUp}
            className="text-4xl sm:text-5xl md:text-6xl lg:text-[4rem] xl:text-[4.5rem] font-black uppercase tracking-tight text-white drop-shadow-md leading-[1.04] mb-6"
          >
            Handcrafted
            <br />
            <span className="text-gradient-orange drop-shadow-md">
              Pizzas & Kebabs
            </span>
          </MotionH1>

          {/* Subtitle */}
          <MotionP
            variants={fadeInUp}
            className="text-base sm:text-lg text-white/85 max-w-lg leading-relaxed mb-8 font-normal"
          >
            Stone-baked artisan crusts, bubbly cheese, and succulent marinated flame-grilled kebabs made fresh to order.
          </MotionP>

          {/* Pizza & Kebab Quality Highlights */}
          <MotionDiv
            variants={fadeInUp}
            className="flex flex-wrap items-center gap-3 mb-10 text-xs font-bold text-white/95"
          >
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-black/40 dark:bg-white/10 border border-white/20 dark:border-white/15 text-white backdrop-blur-md shadow-sm">
              <Flame className="w-3.5 h-3.5 text-cyellow" /> 450°C Stone-Baked Oven
            </span>
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-black/40 dark:bg-white/10 border border-white/20 dark:border-white/15 text-white backdrop-blur-md shadow-sm">
              <UtensilsCrossed className="w-3.5 h-3.5 text-cyellow" /> Flame-Grilled Kebabs
            </span>
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-black/40 dark:bg-white/10 border border-white/20 dark:border-white/15 text-white backdrop-blur-md shadow-sm">
              <Clock className="w-3.5 h-3.5 text-cyellow" /> Fast & Hot Delivery
            </span>
          </MotionDiv>

          {/* Action CTAs */}
          <MotionDiv
            variants={fadeInUp}
            className="flex flex-wrap items-center gap-4 sm:gap-5"
          >
            <button
              onClick={() => router.push("/menu")}
              className="inline-flex items-center gap-3 px-8 py-4 rounded-full bg-cyellow hover:bg-cyellow/90 text-cblack text-sm font-black uppercase tracking-widest transition-all duration-200 shadow-pizza hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
            >
              <UtensilsCrossed className="w-4 h-4" />
              Order Now
              <ChevronRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => router.push("#reservation")}
              className="inline-flex items-center gap-2.5 px-8 py-4 rounded-full border border-white/30 hover:border-cyellow/60 hover:text-cyellow text-white text-sm font-bold uppercase tracking-widest transition-all duration-200 backdrop-blur-md bg-white/10 dark:bg-white/5 cursor-pointer"
            >
              <CalendarDays className="w-4 h-4 text-cyellow" />
              Book a Table
            </button>
          </MotionDiv>
        </div>

        {/* RIGHT COLUMN: Stage Showcase (5 Cols) */}
        <MotionDiv
          variants={fadeInUp}
          className="lg:col-span-5 flex items-center justify-center relative mt-4 lg:mt-0"
        >
          <div className="relative w-[320px] sm:w-[380px] md:w-[420px] lg:w-[440px] aspect-square">
            {/* Outer Rotating Guide Ring */}
            <div className="absolute inset-0 rounded-full border border-dashed border-cyellow/35 animate-spin [animation-duration:45s]" />
            <div className="absolute inset-4 rounded-full border border-border/50 dark:border-white/15" />

            {/* Glowing Stage Plate */}
            <div className="absolute inset-8 rounded-full overflow-hidden border-2 border-cyellow/40 shadow-[0_0_70px_-10px_oklch(0.64_0.21_48/0.4)] dark:shadow-[0_0_70px_-10px_oklch(0.64_0.21_48/0.5)] group">
              <img
                src={heroImageSrc}
                alt="Delicious handcrafted pizza and sizzling kebabs"
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-108"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/40 dark:from-black/60 via-transparent to-transparent" />
            </div>

            {/* Floating Badge 1: Wood-Fired */}
            <div className="absolute -top-2 right-2 bg-card/95 dark:bg-cblack/85 backdrop-blur-md border border-cyellow/40 rounded-2xl px-4 py-3 shadow-xl flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-cyellow/15 border border-cyellow/30 flex items-center justify-center text-cyellow">
                <Flame className="w-5 h-5" />
              </div>
              <div className="text-left">
                <p className="text-[10px] uppercase font-bold text-muted-foreground dark:text-white/60 tracking-wider">
                  Stone Baked
                </p>
                <p className="text-xs font-black text-foreground dark:text-white uppercase">
                  Wood-Fired
                </p>
              </div>
            </div>

            {/* Floating Badge 2: Fresh & Sizzling */}
            <div className="absolute -bottom-3 left-2 bg-card/95 dark:bg-cblack/85 backdrop-blur-md border border-border/60 dark:border-white/20 rounded-2xl px-4 py-3 shadow-xl flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-cfresh/20 border border-cfresh/30 flex items-center justify-center text-cfresh">
                <Award className="w-5 h-5" />
              </div>
              <div className="text-left">
                <p className="text-[10px] uppercase font-bold text-muted-foreground dark:text-white/60 tracking-wider">
                  Quality
                </p>
                <p className="text-xs font-black text-foreground dark:text-white uppercase">
                  Fresh & Sizzling
                </p>
              </div>
            </div>
          </div>
        </MotionDiv>
      </MotionDiv>

      {/* Bottom Gradient Fade to smoothly connect with next section */}
      <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-background to-transparent pointer-events-none" />
    </section>
  );
}

export default Hero;
