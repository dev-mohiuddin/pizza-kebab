"use client";

import React from "react";
import {
  Truck,
  Leaf,
  Award,
  Phone,
  ArrowRight,
  Utensils,
  Gift,
  PartyPopper,
  Sparkles,
  Flame,
} from "lucide-react";
import { MotionDiv, MotionSection, MotionH2 } from "@/components/ui/motion";
import {
  fadeInUp,
  staggerContainer,
  slideInLeft,
  slideInRight,
} from "@/lib/animation-variants";
import { useSelector } from "react-redux";
import { parseHtml } from "../common/html-parser";
import { about1, about2 } from "@/public";

/* ── Top Pizza Feature Strip Card ─────────────────── */
const StripCard = ({
  icon,
  title,
  sub,
}: {
  icon: React.ReactNode;
  title: string;
  sub: string;
}) => (
  <MotionDiv variants={fadeInUp}>
    <div className="flex items-center gap-4 p-5 rounded-2xl bg-card border border-border/50 hover:border-cyellow/40 hover:shadow-pizza transition-all duration-300 group">
      <div className="p-3.5 rounded-2xl bg-cyellow/10 text-cyellow shrink-0 group-hover:bg-cyellow group-hover:text-cblack transition-all duration-300">
        {icon}
      </div>
      <div>
        <p className="text-sm font-black uppercase tracking-wider text-foreground group-hover:text-cyellow transition-colors">
          {title}
        </p>
        <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>
      </div>
    </div>
  </MotionDiv>
);

/* ── Get Started Action Row Card ──────────────────── */
const ActionCard = ({
  icon,
  title,
  sub,
}: {
  icon: React.ReactNode;
  title: string;
  sub: string;
}) => (
  <MotionDiv
    variants={fadeInUp}
    whileHover={{ y: -3, transition: { duration: 0.2 } }}
    className="flex items-center justify-between p-6 bg-card border border-border/50 hover:border-cyellow/50 rounded-2xl hover:shadow-pizza transition-all cursor-pointer group relative overflow-hidden"
  >
    <div className="absolute inset-0 bg-gradient-to-r from-cyellow/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
    <div className="flex items-center gap-4 relative z-10">
      <div className="p-3.5 rounded-2xl bg-cyellow/10 text-cyellow group-hover:bg-cyellow group-hover:text-cblack transition-all duration-300">
        {icon}
      </div>
      <div>
        <p className="text-sm font-black uppercase tracking-wide text-foreground group-hover:text-cyellow transition-colors">
          {title}
        </p>
        <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>
      </div>
    </div>
    <div className="w-9 h-9 rounded-full bg-secondary flex items-center justify-center group-hover:bg-cyellow group-hover:text-cblack transition-all relative z-10">
      <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-cblack transition-colors" />
    </div>
  </MotionDiv>
);

export default function FeatureSection() {
  const settings = useSelector((state: any) => state.allSettings.config);

  return (
    <div className="w-full font-sans">
      {/* ── 1. Top Pizza Feature Strip ───────────────────────── */}
      <div className="border-y border-border/40 bg-card/40 backdrop-blur-sm">
        <MotionSection
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          variants={staggerContainer}
          className="max-w-7xl mx-auto px-4 md:px-8 py-6 grid grid-cols-1 md:grid-cols-3 gap-5"
        >
          <StripCard
            icon={<Truck className="w-5 h-5" />}
            title="Fast Hot Delivery"
            sub="Piping hot pizza & sizzling kebabs"
          />
          <StripCard
            icon={<Leaf className="w-5 h-5" />}
            title="100% Fresh Dough"
            sub="Handcrafted daily with Italian flour"
          />
          <StripCard
            icon={<Award className="w-5 h-5" />}
            title="Artisanal Ingredients"
            sub="Pure mozzarella & prime marinated meats"
          />
        </MotionSection>
      </div>

      {/* ── 2. Pizzeria About & Story Section ──────────────── */}
      <main className="max-w-7xl mx-auto px-4 md:px-8 lg:px-12 py-20 md:py-32">
        <MotionSection
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center mb-28"
        >
          {/* Left: Overlapping Pizzeria Collage (6 cols) */}
          <MotionDiv
            variants={slideInLeft}
            className="lg:col-span-6 relative flex items-center justify-center"
          >
            <div className="relative w-full max-w-[500px]">
              {/* Background ambient glow */}
              <div className="absolute -inset-4 rounded-3xl bg-cyellow/10 blur-3xl" />

              {/* Main Primary Image */}
              <div className="relative h-[340px] sm:h-[420px] w-[82%] rounded-3xl overflow-hidden border-2 border-border/60 shadow-2xl">
                <img
                  src={settings?.setting?.about_image_1 || about1.src}
                  alt="About our kitchen and grill craftsmanship"
                  className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-cblack/70 via-transparent to-transparent" />
              </div>

              {/* Secondary Overlapping Accent Image */}
              <div className="absolute -bottom-8 right-0 h-[220px] sm:h-[280px] w-[58%] rounded-3xl overflow-hidden border-4 border-background shadow-2xl">
                <img
                  src={settings?.setting?.about_image_2 || about2.src}
                  alt="Fresh artisanal ingredients"
                  className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-cblack/60 via-transparent to-transparent" />
              </div>

              {/* Floating Quality Stamp Badge */}
              <div className="absolute -top-4 -left-4 bg-card/90 backdrop-blur-md border border-cyellow/40 rounded-2xl p-4 shadow-xl flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-cyellow flex items-center justify-center text-cblack shadow-pizza">
                  <Flame className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">
                    Crafted Daily
                  </p>
                  <p className="text-xs font-black text-foreground uppercase">
                    Dough & Skewers
                  </p>
                </div>
              </div>
            </div>
          </MotionDiv>

          {/* Right: Story & Details (6 cols) */}
          <MotionDiv
            variants={slideInRight}
            className="lg:col-span-6 flex flex-col justify-center pt-8 lg:pt-0"
          >
            {/* Eyebrow */}
            <div className="flex items-center gap-3 mb-4">
              <div className="h-px w-8 bg-cyellow" />
              <span className="text-cyellow font-black text-xs uppercase tracking-[0.25em]">
                About Our Kitchen & Grill
              </span>
            </div>

            {/* Dynamic About HTML Content or Premium Fallback */}
            <div className="text-foreground leading-relaxed prose prose-base dark:prose-invert max-w-none mb-8 font-sans">
              {settings?.setting?.about ? (
                parseHtml(settings.setting.about)
              ) : (
                <p className="text-muted-foreground text-base leading-relaxed">
                  Crafting authentic wood-fired pizzas and succulent flame-grilled kebabs with passion, traditional recipes, and the finest locally sourced ingredients. From our 48-hour slow-fermented dough to our sizzling marinated skewers, we bring you the ultimate feast of flavor.
                </p>
              )}
            </div>

            {/* Call Us Quick Card */}
            <div className="flex items-center gap-4 p-5 rounded-2xl bg-card border border-border/60 hover:border-cyellow/40 transition-all shadow-md">
              <div className="flex items-center justify-center w-14 h-14 rounded-2xl bg-cyellow text-cblack shadow-pizza shrink-0">
                <Phone className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">
                  Order by Phone ?
                </p>
                <p className="text-base font-black text-foreground mt-0.5 tracking-wide">
                  CALL US:{" "}
                  <span className="text-cyellow">
                    {settings?.setting?.contact_phone || "0123-456-7890"}
                  </span>
                </p>
              </div>
            </div>
          </MotionDiv>
        </MotionSection>

        {/* ── 3. Pizzeria Bento Statistics ───────────────────── */}
        <MotionSection
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={staggerContainer}
          className="grid grid-cols-2 lg:grid-cols-4 gap-5 mb-28"
        >
          {[
            {
              val: settings?.setting?.years_of_experience || "10+",
              lbl: "Years of Pizza & Grill Craft",
              icon: <Sparkles className="w-4 h-4 text-cyellow mb-2" />,
            },
            {
              val: settings?.setting?.menu_dish || "25+",
              lbl: "Signature Pizzas & Kebabs",
              icon: <Utensils className="w-4 h-4 text-cyellow mb-2" />,
            },
            {
              val: settings?.setting?.staffs || "100%",
              lbl: "Fresh Ingredients Daily",
              icon: <Flame className="w-4 h-4 text-cyellow mb-2" />,
            },
            {
              val: settings?.setting?.happy_customers || "50k+",
              lbl: "Happy Food Lovers",
              icon: <Award className="w-4 h-4 text-cyellow mb-2" />,
            },
          ].map((s, i) => (
            <MotionDiv key={i} variants={fadeInUp}>
              <div className="p-7 rounded-3xl bg-card border border-border/50 text-center group hover:border-cyellow/40 hover:shadow-pizza transition-all duration-300 overflow-hidden relative">
                <div className="absolute inset-0 bg-gradient-to-br from-cyellow/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="flex justify-center relative z-10">{s.icon}</div>
                <span className="relative z-10 block text-4xl md:text-5xl font-black text-cyellow mb-1 leading-none tracking-tight">
                  {s.val}
                </span>
                <span className="relative z-10 text-xs text-muted-foreground font-bold uppercase tracking-wider">
                  {s.lbl}
                </span>
              </div>
            </MotionDiv>
          ))}
        </MotionSection>
      </main>

      {/* ── 4. Get Started Action Cards ────────────────────── */}
      <div className="bg-card/40 border-y border-border/40 py-20">
        <MotionSection
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="max-w-6xl mx-auto px-4 md:px-8"
        >
          <MotionH2
            variants={fadeInUp}
            className="text-center text-cyellow text-xs font-black uppercase tracking-[0.3em] mb-12"
          >
            Get Started
          </MotionH2>
          <MotionDiv
            variants={staggerContainer}
            className="grid grid-cols-1 md:grid-cols-2 gap-5"
          >
            <ActionCard
              icon={<Utensils className="w-5 h-5" />}
              title="Book a Table"
              sub="Reserve your table for an authentic pizza & kebab feast"
            />
            <ActionCard
              icon={<Truck className="w-5 h-5" />}
              title="Collection or Fast Delivery"
              sub="Hot pizza & kebab takeaway or fast doorstep delivery"
            />
            <ActionCard
              icon={<Gift className="w-5 h-5" />}
              title="Buy a Gift Card"
              sub="Share the love of authentic pizza & sizzling kebabs"
            />
            <ActionCard
              icon={<PartyPopper className="w-5 h-5" />}
              title="Host a Party or Event"
              sub="Celebrate birthdays & gatherings with fresh pizzas & kebabs"
            />
          </MotionDiv>
        </MotionSection>
      </div>
    </div>
  );
}
