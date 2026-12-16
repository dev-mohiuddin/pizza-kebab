"use client";

import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { blogBg } from "@/public";
import { MotionDiv, MotionSection } from "@/components/ui/motion";
import {
  pageTransition,
  staggerContainer,
  textReveal,
} from "@/lib/animation-variants";
import { parseHtml } from "../common/html-parser";

export default function TermsOfUseContent() {
  const [mounted, setMounted] = useState(false);
  const settings = useSelector((state: any) => state.allSettings.config);

  useEffect(() => {
    setMounted(true);
  }, []);

  const termsOfUseHtml: string | null = settings?.setting?.terms_of_use ?? null;
  const hasDynamicContent = Boolean(
    termsOfUseHtml && termsOfUseHtml.replace(/<[^>]*>/g, "").trim().length > 0
  );

  const defaultHtml = `
  <h2>1. Acceptance of Terms of Use</h2><p>By accessing, browsing, or using this website and our online food ordering platform, you acknowledge that you have read, understood, and agree to be bound by these Terms of Use.</p><h2>2. Permitted Use</h2><p>You may use our website solely for lawful personal purposes, including browsing our menu, placing food orders, and making table reservations.</p><ul><li>You must not misuse the website or attempt unauthorized access to any part of our systems.</li><li>You agree to provide accurate contact, delivery, and payment details when placing an order.</li></ul><h2>3. Account Responsibility</h2><p>If you create an account, you are responsible for maintaining the confidentiality of your login credentials and for all activities that occur under your account.</p><h2>4. Intellectual Property</h2><p>All content, trademarks, logos, images, and text displayed on this website are our property or licensed to us and are protected by applicable intellectual property laws.</p><h2>5. Modifications</h2><p>We reserve the right to update or modify these Terms of Use at any time without prior notice. Continued use of the website constitutes acceptance of the updated terms.</p>`;

  return (
    <MotionDiv
      initial="hidden"
      animate="visible"
      exit="exit"
      variants={pageTransition}
    >
      <div
        className="relative w-full h-[30vh] md:h-[40vh] bg-cover bg-center"
        style={{ backgroundImage: `url(${blogBg.src})` }}
      >
        <div className="absolute inset-0 bg-black opacity-50" />
        <MotionDiv
          variants={textReveal}
          className="relative px-4 z-10 flex flex-col items-center justify-center h-full text-white text-center"
        >
          <h1 className="text-4xl md:text-5xl xl:text-6xl font-bold">
            Terms of Use
          </h1>
          <p className="mt-2 text-lg">
            Guidelines for accessing and using our website
          </p>
        </MotionDiv>
      </div>

      <MotionSection
        variants={staggerContainer}
        className="container max-w-5xl mx-auto px-4 py-8 md:py-16"
      >
        <div className="prose dark:prose-invert max-w-none">
          {mounted && hasDynamicContent
            ? parseHtml(termsOfUseHtml!)
            : mounted
              ? parseHtml(defaultHtml)
              : null}
        </div>
      </MotionSection>
    </MotionDiv>
  );
}
