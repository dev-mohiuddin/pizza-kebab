"use client";

import { blogBg } from "@/public";
import { MotionDiv, MotionSection } from "@/components/ui/motion";
import {
  pageTransition,
  staggerContainer,
  textReveal,
} from "@/lib/animation-variants";
import { useSelector } from "react-redux";
import { motion } from "framer-motion";
import { parseHtml } from "../common/html-parser";

export default function TermsContent() {
  const settings = useSelector((state: any) => state.allSettings.config);
  const termsHtml: string | null =
    settings?.setting?.terms_and_conditions ?? null;

  // Fallback static HTML if backend doesn't provide terms
  const defaultHtml = `
  <h2>1. Acceptance of Terms</h2><p>By accessing and using this Website, you agree to be bound by these Terms and Conditions. If you do not agree with any part of these terms, you must not use our services.</p><h2>2. Ordering and Contract</h2><p>When you place an order through our Website, it constitutes an offer to purchase. A contract is formed only when we confirm your order. We reserve the right to refuse service or cancel orders at our discretion.</p><ul><li>Users must provide accurate and complete information.</li><li>Minimum order values may apply.</li><li>You must be of legal age to place an order.</li></ul><h2>3. Pricing and Payment</h2><p>All prices are listed on the Website and include applicable taxes (e.g., VAT) unless stated otherwise. Delivery fees may apply.</p><ul><li>Payments must be made at the time of ordering or upon delivery if available.</li><li>We use secure third-party payment gateways.</li><li>Prices are subject to change without prior notice.</li></ul><h2>4. Delivery and Pickup</h2><p>We aim to deliver your order within the estimated timeframe provided. However, delivery times are estimates and not guaranteed.</p><ul><li>It is your responsibility to be available at the delivery address.</li><li>If choosing pickup, you must collect your order within the specified window.</li><li>We are not responsible for delays caused by external factors (traffic, weather, etc.).</li></ul><h2>5. Cancellations and Refunds</h2><p>Cancellations may be allowed if the kitchen has not yet started preparing your order.</p><ul><li>Refunds for cancelled orders are processed according to our internal policy.</li><li>If there is an issue with your order, please contact us immediately for resolution.</li></ul><h2>6. Limitation of Liability</h2><p>To the maximum extent permitted by law, we shall not be liable for any indirect, incidental, or consequential damages arising from your use of our service or products.</p><h2>7. Intellectual Property</h2><p>All content on this Website, including text, graphics, logos, and images, is our property and protected by copyright laws.</p><h2>8. Governing Law</h2><p>These Terms and Conditions are governed by and construed in accordance with the laws of the jurisdiction in which the restaurant operates.</p>`;

  const htmlToParse = termsHtml ?? defaultHtml;

  // Use shared parseHtml utility from lib
  // (parser handles sanitization and wraps common tags with motion components)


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
        <div className="absolute inset-0 bg-black/45 dark:bg-black/75 transition-colors duration-300" />
        <MotionDiv
          variants={textReveal}
          className="relative px-4 z-10 flex flex-col items-center justify-center h-full text-white text-center"
        >
          <h1 className="text-4xl md:text-5xl xl:text-6xl font-bold">
            Terms & Conditions
          </h1>
          <p className="mt-2 text-lg">
            Rules and guidelines for using our services
          </p>
        </MotionDiv>
      </div>

      <MotionSection
        variants={staggerContainer}
        className="container max-w-5xl mx-auto px-4 py-8 md:py-16"
      >
        <div className="prose dark:prose-invert max-w-none">
          {/* Render parsed HTML with motion variants */}
          {parseHtml(htmlToParse)}
        </div>
      </MotionSection>
    </MotionDiv>
  );
}
