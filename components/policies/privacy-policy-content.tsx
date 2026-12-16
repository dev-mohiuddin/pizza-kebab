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

export default function PrivacyPolicyContent() {
  const [mounted, setMounted] = useState(false);
  const settings = useSelector((state: any) => state.allSettings.config);

  useEffect(() => {
    setMounted(true);
  }, []);

  const privacyHtml: string | null = settings?.setting?.privacy_policy ?? null;
  const hasDynamicContent = Boolean(
    privacyHtml && privacyHtml.replace(/<[^>]*>/g, "").trim().length > 0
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
            Privacy Policy
          </h1>
          <p className="mt-2 text-lg">
            How we handle your data with care and transparency
          </p>
        </MotionDiv>
      </div>

      <MotionSection
        variants={staggerContainer}
        className="container max-w-5xl mx-auto px-4 py-8 md:py-16"
      >
        <div className="prose dark:prose-invert max-w-none">
          {mounted && hasDynamicContent ? (
            parseHtml(privacyHtml!)
          ) : (
            <>
          <MotionSection variants={textReveal} className="mb-10">
            <h2 className="text-2xl font-bold mb-4">1. Introduction</h2>
            <p className="mb-4">
              Welcome to our Restaurant Online Food Ordering System. We are committed to protecting your personal information and your right to privacy. If you have any questions or concerns about our policy, or our practices with regards to your personal information, please contact us.
            </p>
          </MotionSection>

          <MotionSection variants={textReveal} className="mb-10">
            <h2 className="text-2xl font-bold mb-4">2. Information We Collect</h2>
            <p className="mb-4">
              We collect personal information that you voluntarily provide to us when you register on the Website, place an order, or otherwise contact us. The personal information that we collect includes:
            </p>
            <ul className="list-disc pl-6 mb-4 space-y-2">
              <li><strong>Contact Data:</strong> Name, email address, phone number, and delivery address.</li>
              <li><strong>Payment Data:</strong> Payment details are processed by our secure payment processors. We do not store full credit card information on our servers.</li>
              <li><strong>Order History:</strong> Details of the items you have ordered and your preferences.</li>
              <li><strong>Technical Data:</strong> IP address, browser type, and device information used to access our service.</li>
            </ul>
          </MotionSection>

          <MotionSection variants={textReveal} className="mb-10">
            <h2 className="text-2xl font-bold mb-4">3. How We Use Your Information</h2>
            <p className="mb-4">
              We use personal information collected via our Website for several business purposes, including:
            </p>
            <ul className="list-disc pl-6 mb-4 space-y-2">
              <li>To facilitate account creation and logon process.</li>
              <li>To process and deliver your food orders.</li>
              <li>To send you administrative information, such as order confirmations and updates.</li>
              <li>To improve our services and user experience through analytics.</li>
              <li>To comply with legal obligations and prevent fraud.</li>
            </ul>
          </MotionSection>

          <MotionSection variants={textReveal} className="mb-10">
            <h2 className="text-2xl font-bold mb-4">4. Sharing Your Information</h2>
            <p className="mb-4">
              We only share information with your consent, to comply with laws, to provide you with services, to protect your rights, or to fulfill business obligations. This includes sharing with:
            </p>
            <ul className="list-disc pl-6 mb-4 space-y-2">
              <li><strong>Delivery Partners:</strong> So they can deliver your order to the correct address.</li>
              <li><strong>Payment Processors:</strong> To process your transactions securely.</li>
              <li><strong>Analytics Providers:</strong> To help us understand how users interact with our Website.</li>
            </ul>
          </MotionSection>

          <MotionSection variants={textReveal} className="mb-10">
            <h2 className="text-2xl font-bold mb-4">5. Cookies and Tracking</h2>
            <p className="mb-4">
              We use cookies and similar tracking technologies to access or store information. Cookies help us remember your cart items, keep you logged in, and analyze web traffic. You can choose to disable cookies through your browser settings, but some features of our service may not function properly.
            </p>
          </MotionSection>

          <MotionSection variants={textReveal} className="mb-10">
            <h2 className="text-2xl font-bold mb-4">6. Data Security</h2>
            <p className="mb-4">
              We have implemented appropriate technical and organizational security measures designed to protect the security of any personal information we process. However, please also remember that we cannot guarantee that the internet itself is 100% secure.
            </p>
          </MotionSection>

          <MotionSection variants={textReveal} className="mb-10">
            <h2 className="text-2xl font-bold mb-4">7. Your Privacy Rights</h2>
            <p className="mb-4">
              Depending on your location, you may have certain rights regarding your personal information, such as the right to access, correct, or delete your data. You can manage your account settings or contact us directly to exercise these rights.
            </p>
          </MotionSection>

          <MotionSection variants={textReveal}>
            <h2 className="text-2xl font-bold mb-4">8. Contact Us</h2>
            <p>
              If you have questions or comments about this policy, you may email us at support@restaurant-online.com.
            </p>
          </MotionSection>
            </>
          )}
        </div>
      </MotionSection>
    </MotionDiv>
  );
}
