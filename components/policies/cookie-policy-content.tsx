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

export default function CookiePolicyContent() {
  const [mounted, setMounted] = useState(false);
  const settings = useSelector((state: any) => state.allSettings.config);

  useEffect(() => {
    setMounted(true);
  }, []);

  const cookieHtml: string | null = settings?.setting?.cookie_policy ?? null;
  const hasDynamicContent = Boolean(
    cookieHtml && cookieHtml.replace(/<[^>]*>/g, "").trim().length > 0
  );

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
            Cookie Policy
          </h1>
          <p className="mt-2 text-lg">Transparency about our use of cookies</p>
        </MotionDiv>
      </div>

      <MotionSection
        variants={staggerContainer}
        className="container max-w-5xl mx-auto px-4 py-8 md:py-16"
      >
        <div className="prose dark:prose-invert max-w-none">
          {mounted && hasDynamicContent ? (
            parseHtml(cookieHtml!)
          ) : (
            <>
          <MotionSection variants={textReveal} className="mb-10">
            <h2 className="text-2xl font-bold mb-4">1. What are Cookies?</h2>
            <p className="mb-4">
              Cookies are small text files that are stored on your device (computer or mobile device) when you visit a website. They are widely used to make websites work more efficiently and to provide information to the owners of the site.
            </p>
          </MotionSection>

          <MotionSection variants={textReveal} className="mb-10">
            <h2 className="text-2xl font-bold mb-4">2. Why We Use Cookies</h2>
            <p className="mb-4">We use cookies for several reasons, including:</p>
            <ul className="list-disc pl-6 mb-4 space-y-2">
              <li><strong>Essential Cookies:</strong> These are necessary for the website to function. They include cookies that help you log into secure areas and keep track of items in your shopping cart.</li>
              <li><strong>Performance and Analytics Cookies:</strong> These allow us to recognize and count the number of visitors and see how visitors move around our website when they are using it.</li>
              <li><strong>Functionality Cookies:</strong> These are used to recognize you when you return to our website, enabling us to personalize our content for you and remember your preferences.</li>
            </ul>
          </MotionSection>

          <MotionSection variants={textReveal} className="mb-10">
            <h2 className="text-2xl font-bold mb-4">3. Managing Cookies</h2>
            <p className="mb-4">
              Most web browsers allow you to control cookies through their settings. You can choose to block all cookies, or only third-party cookies. However, if you use your browser settings to block all cookies (including essential cookies), you may not be able to access all or parts of our Website.
            </p>
            <p className="mb-4">
              To find out more about cookies, including how to see what cookies have been set, visit <a href="https://www.aboutcookies.org" target="_blank" rel="noopener noreferrer" className="text-cyellow underline">www.aboutcookies.org</a>.
            </p>
          </MotionSection>

          <MotionSection variants={textReveal}>
            <h2 className="text-2xl font-bold mb-4">4. Updates to This Policy</h2>
            <p>
              We may update our Cookie Policy from time to time. We encourage you to periodically review this page for the latest information on our cookie practices.
            </p>
          </MotionSection>
            </>
          )}
        </div>
      </MotionSection>
    </MotionDiv>
  );
}
