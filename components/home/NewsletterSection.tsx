"use client";

import React, { useState } from "react";
import { newsLetterBg } from "@/public";
import { useSelector } from "react-redux";
import { Send, CheckCircle2, Flame } from "lucide-react";

export default function NewsletterSection() {
  const settings = useSelector((state: any) => state.allSettings.config);
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setLoading(true);
    await new Promise((r) => setTimeout(r, 600));
    setSubmitted(true);
    setLoading(false);
  };

  return (
    <section className="relative w-full overflow-hidden py-24 bg-background dark:bg-cblack transition-colors duration-300">
      {/* Background Image with Light / Dark Adaptive Overlay */}
      <div className="absolute inset-0 z-0">
        <img
          src={newsLetterBg.src}
          alt="Newsletter background"
          className="w-full h-full object-cover object-center opacity-55 dark:opacity-40 transition-all duration-700"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/65 via-black/50 to-black/35 dark:from-cblack/90 dark:via-cblack/80 dark:to-cblack/65 transition-colors duration-300" />
        <div className="absolute inset-0 food-pattern-bg opacity-30" />
      </div>

      {/* Decorative Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[300px] bg-cyellow/10 rounded-full blur-3xl pointer-events-none" />

      {/* Content */}
      <div className="relative z-10 max-w-4xl mx-auto px-5 sm:px-8 flex flex-col items-center text-center">
        {/* Badge */}
        <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-cyellow/40 bg-cyellow/10 text-cyellow text-xs font-black uppercase tracking-[0.22em] mb-6">
          <Flame className="w-3.5 h-3.5" /> VIP CLUB
        </span>

        <h2 className="text-3xl sm:text-4xl md:text-5xl font-black uppercase tracking-tight text-white mb-4 drop-shadow-md">
          Get Exclusive Deals & Special Offers
        </h2>
        <p className="text-sm md:text-base text-white/80 max-w-lg leading-relaxed mb-10 font-normal">
          Join our VIP Club to receive secret discount vouchers, special offers, and first access to new artisan pizzas & sizzling kebabs.
        </p>

        {!submitted ? (
          <form
            onSubmit={handleSubmit}
            className="w-full max-w-lg flex flex-col sm:flex-row gap-3 bg-black/40 dark:bg-white/5 border border-white/20 dark:border-white/15 p-2 rounded-full backdrop-blur-md shadow-2xl"
          >
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address"
              required
              className="flex-1 px-6 py-3.5 bg-transparent text-white placeholder-white/60 text-sm sm:text-base focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-full bg-cyellow hover:bg-cyellow/90 text-cblack font-black text-sm uppercase tracking-widest transition-all duration-200 shadow-pizza disabled:opacity-70 shrink-0 cursor-pointer"
            >
              {loading ? (
                <span className="w-4 h-4 border-2 border-cblack/30 border-t-cblack rounded-full animate-spin" />
              ) : (
                <>
                  Get VIP Deals <Send className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </form>
        ) : (
          <div className="flex flex-col items-center gap-3 text-foreground dark:text-white bg-card/90 dark:bg-white/5 border border-cyellow/30 p-8 rounded-3xl backdrop-blur-md shadow-xl">
            <CheckCircle2 className="w-12 h-12 text-cyellow" />
            <p className="text-lg font-black uppercase tracking-wide text-foreground dark:text-white">
              Welcome to the VIP Club!
            </p>
            <p className="text-sm text-muted-foreground dark:text-white/70">
              Thank you! Watch your inbox for your exclusive discount voucher.
            </p>
          </div>
        )}

        <p className="mt-6 text-xs text-muted-foreground/60 dark:text-white/40">
          No spam, ever. Unsubscribe at any time.
        </p>
      </div>
    </section>
  );
}
