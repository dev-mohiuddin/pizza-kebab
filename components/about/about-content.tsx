"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { aboutBg, aboutSecImg } from "@/public";
import Image from "next/image";
import { Clock, Users, Award, HandHeart, Flame, UtensilsCrossed, ChevronRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { fullDashedBorder } from "@/lib/utils";
import { MotionDiv, MotionSection } from "@/components/ui/motion";
import {
  fadeInUp,
  staggerContainer,
  slideInLeft,
  slideInRight,
} from "@/lib/animation-variants";
import { useSelector } from "react-redux";
import { parseHtml } from "../common/html-parser";

export default function AboutContent() {
  const [mounted, setMounted] = useState(false);
  const settings = useSelector((state: any) => state.allSettings.config);

  useEffect(() => {
    setMounted(true);
  }, []);

  const hasAboutText = Boolean(
    settings?.setting?.about &&
      settings.setting.about.replace(/<[^>]*>/g, "").trim().length > 0
  );

  return (
    <div className="w-full bg-background text-foreground font-sans">
      <div
        className="relative w-full h-[50vh] bg-cover bg-center"
        style={{ backgroundImage: `url(${settings?.setting?.hero_section_banner || aboutBg.src})` }}
      >
        <div className="absolute inset-0 bg-black/45 dark:bg-black/75 transition-colors duration-300" />
        <MotionDiv
          initial="hidden"
          animate="visible"
          variants={staggerContainer}
          className="relative px-4 z-10 flex flex-col items-center justify-center h-full text-white"
        >
          <MotionDiv variants={fadeInUp} className="text-center">
            <h1 className="text-4xl md:text-5xl xl:text-6xl font-black uppercase tracking-tight">
              Our Story
            </h1>
            <p className="mt-3 text-base sm:text-lg text-white/80 max-w-xl">
              A journey of authentic artisan pizza, sizzling flame-grilled kebabs, and culinary passion.
            </p>
          </MotionDiv>
        </MotionDiv>
      </div>

      <div className="container max-w-5xl mx-auto px-4">
        <div>
          <MotionSection
            className="flex flex-col md:flex-row items-center md:items-start gap-8 md:gap-12 py-12 md:py-20"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
          >
            <MotionDiv variants={slideInLeft} className="md:w-1/2">
              <div className="rounded-3xl overflow-hidden border border-border/60 shadow-2xl">
                <img
                  src={settings?.setting?.about_image || aboutSecImg.src}
                  alt="About Our Restaurant & Grill"
                  className="w-full h-auto object-cover"
                />
              </div>
            </MotionDiv>
            <MotionDiv variants={slideInRight} className="md:w-1/2">
              <div
                className="prose prose-lg dark:prose-invert max-w-none w-full"
                style={{ overflow: "auto", maxHeight: "600px", padding: "4px" }}
              >
                {mounted && hasAboutText ? (
                  parseHtml(settings.setting.about)
                ) : (
                  <>
                    <h2 className="text-3xl font-black uppercase tracking-tight mb-4 text-foreground">
                      Tradition Meets Artisan Craft
                    </h2>
                    <p className="mb-4 text-muted-foreground leading-relaxed">
                      Our kitchen began with a simple mission: to craft genuine stone-baked pizzas and succulent flame-grilled kebabs using the finest authentic ingredients. From hand-stretched slow-fermented dough to secret-recipe marinated skewers grilled over open fire, every dish is prepared to perfection.
                    </p>
                  </>
                )}
              </div>
            </MotionDiv>
          </MotionSection>
        </div>
      </div>

      {/* ── Fixed Statistics Card (Dark/Light Seamless) ── */}
      <MotionDiv
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        variants={fadeInUp}
        className="px-4"
      >
        <Card className="max-w-5xl mx-auto bg-card border border-border/60 text-card-foreground rounded-3xl shadow-2xl overflow-hidden">
          <CardContent className="py-8 md:py-12 grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-6">
            <div className="flex justify-center items-center flex-col gap-2.5 text-center">
              <div className="h-12 w-12 rounded-2xl bg-cyellow/15 border border-cyellow/30 justify-center items-center flex text-cyellow">
                <Clock className="w-6 h-6" />
              </div>
              <h3 className="font-black text-3xl sm:text-4xl text-cyellow tracking-tight">
                {settings?.setting?.years_of_service || "10+"}
              </h3>
              <p className="font-bold uppercase tracking-wider text-xs text-muted-foreground">
                Years of Pizza & Grill Craft
              </p>
            </div>

            <div className="flex justify-center items-center flex-col gap-2.5 text-center">
              <div className="h-12 w-12 rounded-2xl bg-cyellow/15 border border-cyellow/30 justify-center items-center flex text-cyellow">
                <Users className="w-6 h-6" />
              </div>
              <h3 className="font-black text-3xl sm:text-4xl text-cyellow tracking-tight">
                {settings?.setting?.happy_customers || "50k+"}
              </h3>
              <p className="font-bold uppercase tracking-wider text-xs text-muted-foreground">
                Happy Food Lovers
              </p>
            </div>

            <div className="flex justify-center items-center flex-col gap-2.5 text-center">
              <div className="h-12 w-12 rounded-2xl bg-cyellow/15 border border-cyellow/30 justify-center items-center flex text-cyellow">
                <Award className="w-6 h-6" />
              </div>
              <h3 className="font-black text-3xl sm:text-4xl text-cyellow tracking-tight">
                {settings?.setting?.culinary_awards || "15+"}
              </h3>
              <p className="font-bold uppercase tracking-wider text-xs text-muted-foreground">
                Artisan Awards
              </p>
            </div>
          </CardContent>
        </Card>
      </MotionDiv>

      {/* ── Core Values ── */}
      <MotionSection
        className="max-w-5xl px-4 mx-auto py-16 md:py-24"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        variants={staggerContainer}
      >
        <MotionDiv
          variants={fadeInUp}
          className="flex justify-center items-center flex-col text-center"
        >
          <div className="flex items-center gap-3 mb-3">
            <div className="h-px w-8 bg-cyellow" />
            <span className="text-cyellow font-black text-xs uppercase tracking-widest">
              OUR PILLARS
            </span>
            <div className="h-px w-8 bg-cyellow" />
          </div>
          <h2 className="text-3xl sm:text-4xl font-black uppercase tracking-tight text-foreground mb-3">
            Our Core Values
          </h2>
          <p className="text-sm sm:text-base text-muted-foreground max-w-2xl">
            We serve an authentic dining experience uniting artisanal pizzas and flame-grilled kebabs rooted in these three pillars.
          </p>
        </MotionDiv>

        <MotionDiv
          variants={staggerContainer}
          className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          <MotionDiv
            variants={fadeInUp}
            className="w-full p-8 flex flex-col justify-center items-center rounded-3xl bg-card border border-border/60 hover:border-cyellow/40 hover:shadow-pizza transition-all duration-300 text-center"
          >
            <h3 className="text-lg font-black uppercase tracking-wide text-foreground mb-2">Authenticity</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              We take pride in our slow-fermented dough, stone-deck ovens, and traditional marinated skewers, ensuring every bite reflects genuine culinary heritage.
            </p>
          </MotionDiv>

          <MotionDiv
            variants={fadeInUp}
            className="w-full p-8 flex flex-col justify-center items-center rounded-3xl bg-card border border-border/60 hover:border-cyellow/40 hover:shadow-pizza transition-all duration-300 text-center"
          >
            <h3 className="text-lg font-black uppercase tracking-wide text-foreground mb-2">Quality</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Our commitment means using only fresh Fior di Latte mozzarella, San Marzano tomatoes, and prime butcher-cut meats seasoned with aromatic herbs.
            </p>
          </MotionDiv>

          <MotionDiv
            variants={fadeInUp}
            className="w-full p-8 flex flex-col justify-center items-center rounded-3xl bg-card border border-border/60 hover:border-cyellow/40 hover:shadow-pizza transition-all duration-300 text-center"
          >
            <h3 className="text-lg font-black uppercase tracking-wide text-foreground mb-2">Community</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              We believe in bringing families and friends together around the table to share warm memories, fresh pizza, and sizzling kebabs.
            </p>
          </MotionDiv>
        </MotionDiv>
      </MotionSection>

      {/* ── Dual Craft: Oven & Flame Grill ── */}
      <section className="border-t border-border/40 bg-card/40 py-16 md:py-24">
        <div className="max-w-5xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
            <div className="p-8 sm:p-10 rounded-3xl bg-card border border-border/60 shadow-lg relative overflow-hidden">
              <div className="w-12 h-12 rounded-2xl bg-cyellow/15 border border-cyellow/30 flex items-center justify-center text-cyellow mb-6 shadow-sm">
                <Flame className="w-6 h-6" />
              </div>
              <h3 className="text-2xl font-black uppercase tracking-tight text-foreground mb-3">
                450°C Stone-Deck Oven
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Our stone-deck ovens bake each pizza at blazing temperatures, locking in bubbling cheese and blistering the airy slow-fermented crust into crispy, golden perfection.
              </p>
            </div>

            <div className="p-8 sm:p-10 rounded-3xl bg-card border border-border/60 shadow-lg relative overflow-hidden">
              <div className="w-12 h-12 rounded-2xl bg-cfresh/20 border border-cfresh/30 flex items-center justify-center text-cfresh mb-6 shadow-sm">
                <UtensilsCrossed className="w-6 h-6" />
              </div>
              <h3 className="text-2xl font-black uppercase tracking-tight text-foreground mb-3">
                Charcoal Flame Grill
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Tender marinated chicken, seasoned lamb, and prime skewers grilled over open charcoal embers to create an authentic smoky char and succulent, juicy flavor.
              </p>
            </div>
          </div>

          {/* CTA Banner */}
          <div className="p-8 sm:p-12 rounded-3xl bg-gradient-to-r from-cyellow/15 via-cyellow/10 to-transparent border border-cyellow/30 flex flex-col sm:flex-row items-center justify-between gap-6 text-center sm:text-left">
            <div>
              <h4 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-foreground">
                Ready to Taste the Difference?
              </h4>
              <p className="text-sm text-muted-foreground mt-1">
                Explore our full menu of pizzas, calzones, kebabs, and wraps.
              </p>
            </div>
            <Link
              href="/menu"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-full bg-cyellow hover:bg-cyellow/90 text-cblack font-black uppercase tracking-widest text-xs shadow-pizza transition-all hover:scale-105 shrink-0"
            >
              Order Online <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
