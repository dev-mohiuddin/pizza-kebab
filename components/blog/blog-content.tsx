"use client";

import BlogCard from "@/components/common/blog-card";
import { blogBg } from "@/public";
import { MotionDiv, MotionSection } from "@/components/ui/motion";
import {
  pageTransition,
  staggerContainer,
  cardHover,
  textReveal,
} from "@/lib/animation-variants";

interface BlogPost {
  id: number;
  image: string;
  title: string;
  description: string;
  date: string;
  views: string;
}

const blogPosts: BlogPost[] = [
  {
    id: 1,
    image:
      "https://images.unsplash.com/photo-1513104890138-7c749659a591?q=80&w=2070&auto=format&fit=crop",
    title: "The Art of Slow-Fermented Dough: Secrets Behind Our Crispy Crust",
    description:
      "Discover how a 48-hour cold fermentation process creates the airy, bubbly crust and digestibility that sets authentic stone-baked pizzas apart.",
    date: "15th Oct 2025",
    views: "18k Views",
  },
  {
    id: 2,
    image:
      "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?q=80&w=2070&auto=format&fit=crop",
    title: "From Skewer to Flame: How We Craft Tender, Sizzling Kebabs",
    description:
      "Explore our signature marinades with crushed garlic, aromatic cumin, and flame-grilling techniques that seal in savory juices on every skewer.",
    date: "2nd Nov 2025",
    views: "24k Views",
  },
  {
    id: 3,
    image:
      "https://images.unsplash.com/photo-1544025162-d76694265947?q=80&w=2069&auto=format&fit=crop",
    title: "Pizza & Kebab Pairings: The Ultimate Feast for Gatherings",
    description:
      "Why stone-baked pizza and flame-grilled kebabs complement each other so well, and how to build the perfect platter for family dinners and weekend parties.",
    date: "20th Dec 2025",
    views: "15k Views",
  },
];

export default function BlogContent() {
  return (
    <MotionDiv
      variants={pageTransition}
      initial="hidden"
      animate="visible"
      exit="exit"
    >
      <div
        className="relative w-full h-[50vh] bg-cover bg-center"
        style={{ backgroundImage: `url(${blogBg.src})` }}
      >
        <div className="absolute inset-0 bg-black/45 dark:bg-black/75 transition-colors duration-300" />
        <MotionDiv
          variants={textReveal}
          className="relative z-10 flex flex-col px-4 items-center justify-center h-full text-white text-center"
        >
          <h1 className="text-4xl md:text-5xl xl:text-6xl font-black uppercase tracking-tight">
            Our Stories & Blog
          </h1>
          <p className="mt-3 text-base sm:text-lg text-white/80 max-w-xl text-center">
            A journey of slow-fermented artisan crusts, sizzling flame-grilled skewers, and kitchen craftsmanship.
          </p>
        </MotionDiv>
      </div>
      <MotionSection variants={staggerContainer} className="container max-w-7xl mx-auto px-4 md:px-8">
        <section className="w-full py-16 md:py-24 font-sans">
          <div className="max-w-7xl mx-auto">
            <MotionDiv variants={textReveal} className="text-center mb-16">
              <div className="flex items-center justify-center gap-3 mb-3">
                <div className="h-px w-8 bg-cyellow" />
                <span className="text-cyellow font-black text-xs uppercase tracking-widest">
                  CULINARY CHRONICLES
                </span>
                <div className="h-px w-8 bg-cyellow" />
              </div>
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-black uppercase tracking-tight mb-4 text-foreground">
                Latest Stories & <span className="text-cyellow">Recipes</span>
              </h2>
              <p className="text-muted-foreground text-sm md:text-base max-w-xl mx-auto">
                Read our chef tips, ingredient spotlights, and the passion that fuels every oven-baked pizza and flame-seared kebab.
              </p>
            </MotionDiv>

            <MotionDiv
              variants={staggerContainer}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
            >
              {blogPosts.map((post) => (
                <MotionDiv
                  key={post.id}
                  variants={cardHover}
                  whileHover="hover"
                  className="h-full"
                >
                  <BlogCard post={post} />
                </MotionDiv>
              ))}
            </MotionDiv>
          </div>
        </section>
      </MotionSection>
    </MotionDiv>
  );
}
