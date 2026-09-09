import React from "react";
import { Flame, Sparkles, Award } from "lucide-react";

interface FeatureItem {
  icon: React.ReactNode;
  title: string;
  description: string;
  badge: string;
}

const PizzaDoughSvg = ({ className }: { className?: string }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <circle cx="12" cy="12" r="9" />
    <path d="M12 3v18" />
    <path d="M3 12h18" />
    <circle cx="8" cy="8" r="1" fill="currentColor" />
    <circle cx="16" cy="8" r="1" fill="currentColor" />
    <circle cx="8" cy="16" r="1" fill="currentColor" />
    <circle cx="16" cy="16" r="1" fill="currentColor" />
  </svg>
);

const IngredientsSvg = ({ className }: { className?: string }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="M7 3c2.5 0 4.5 2 4.5 4.5S9.5 12 7 12 2.5 10 2.5 7.5 4.5 3 7 3Z" />
    <path d="M13 8c2.5 0 4.5 2 4.5 4.5S15.5 17 13 17s-4.5-2-4.5-4.5S10.5 8 13 8Z" />
    <path d="M17 14c2.5 0 4.5 2 4.5 4.5S19.5 23 17 23s-4.5-2-4.5-4.5S14.5 14 17 14Z" />
  </svg>
);

const MasterChefSvg = ({ className }: { className?: string }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="M6 13.87A4 4 0 0 1 7.41 6a5.11 5.11 0 0 1 1.05-1.54 5 5 0 0 1 7.08 0A5.11 5.11 0 0 1 16.59 6 4 4 0 0 1 18 13.87V21H6Z" />
    <line x1="6" y1="17" x2="18" y2="17" />
  </svg>
);

const features: FeatureItem[] = [
  {
    icon: <PizzaDoughSvg className="w-8 h-8" />,
    title: "PIZZAS & KEBABS FOR EVERY TASTE",
    description:
      "From traditional stone-baked pizzas to succulent flame-grilled skewers and shawarmas, find your perfect meal crafted fresh to order.",
    badge: "Signature Flavors",
  },
  {
    icon: <IngredientsSvg className="w-8 h-8" />,
    title: "100% FRESH & PRIME INGREDIENTS",
    description:
      "We source authentic San Marzano tomatoes, fresh Fior di Latte mozzarella, prime marinated meats, and fragrant Mediterranean spices.",
    badge: "Farm & Grill Fresh",
  },
  {
    icon: <MasterChefSvg className="w-8 h-8" />,
    title: "STONE-BAKED OVEN & CHARBROILED GRILL",
    description:
      "Seasoned culinary craftsmanship, combining 450°C stone-deck ovens with searing charcoal grills for unforgettable crusts and tender meats.",
    badge: "Artisan Mastery",
  },
];

export default function WhyChooseUsSection() {
  return (
    <section className="w-full py-24 px-4 sm:px-6 md:px-10 lg:px-16 bg-background food-pattern-bg relative overflow-hidden">
      {/* Background ambient lighting */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-cyellow/5 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Header */}
        <div className="flex flex-col items-center text-center mb-18">
          <div className="flex items-center gap-3 mb-4">
            <div className="h-px w-10 bg-cyellow" />
            <span className="text-cyellow font-black text-xs uppercase tracking-[0.25em]">
              Why Choose Us
            </span>
            <div className="h-px w-10 bg-cyellow" />
          </div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black uppercase tracking-tight text-foreground mb-5">
            Why Food Lovers Choose Us?
          </h2>
          <p className="max-w-2xl text-sm md:text-base leading-relaxed text-muted-foreground font-normal">
            From our 48-hour slow-fermented pizza dough to our sizzling charcoal-grilled skewers, every dish is handcrafted with passion and premium ingredients.
          </p>
        </div>

        {/* Feature Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
          {features.map((f, idx) => (
            <div
              key={idx}
              className="group relative flex flex-col p-8 sm:p-10 rounded-3xl border border-border/60 hover:border-cyellow/50 bg-card hover:bg-card/80 transition-all duration-400 hover:shadow-pizza overflow-hidden"
            >
              {/* Giant background watermark index */}
              <span className="absolute top-4 right-6 text-foreground/5 group-hover:text-cyellow/10 font-black text-7xl leading-none select-none pointer-events-none transition-colors duration-400">
                {String(idx + 1).padStart(2, "0")}
              </span>

              {/* Glowing top line */}
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-cyellow/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

              {/* Icon Container with Floating Badge */}
              <div className="flex items-center justify-between mb-8 relative z-10">
                <div className="w-16 h-16 rounded-2xl bg-cyellow/10 border border-cyellow/30 group-hover:bg-cyellow group-hover:text-cblack group-hover:scale-105 transition-all duration-300 flex items-center justify-center text-cyellow shadow-sm">
                  {f.icon}
                </div>
                <span className="text-[10px] font-black uppercase tracking-widest text-cyellow px-3 py-1 rounded-full bg-cyellow/10 border border-cyellow/20">
                  {f.badge}
                </span>
              </div>

              {/* Content */}
              <h3 className="relative z-10 text-lg font-black uppercase tracking-wide text-foreground mb-3.5 group-hover:text-cyellow transition-colors">
                {f.title}
              </h3>
              <p className="relative z-10 text-sm leading-relaxed text-muted-foreground font-normal">
                {f.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
