import React from "react";
import parse, { domToReact, Element as DomElement, HTMLReactParserOptions, DOMNode } from "html-react-parser";
import DOMPurify from "dompurify";
import { motion } from "framer-motion";
import { textReveal } from "@/lib/animation-variants";

// Universal HTML parser for backend rich text with dynamic tags and motion
export const parseHtml = (html: string): React.ReactNode => {
  if (typeof window === "undefined") return null;
  const clean = DOMPurify.sanitize(html, { USE_PROFILES: { html: true } });

  const options: HTMLReactParserOptions = {
    replace: (node: DOMNode) => {
      if (node.type !== "tag") return;
      const tag = (node as DomElement).name;
      const children = domToReact((node as any).children, options as any);
      switch (tag) {
        case "h1":
          return (
            <motion.h1 key={Math.random()} variants={textReveal} className="text-3xl font-bold mb-2">
              {children}
            </motion.h1>
          );
        case "h2":
          return (
            <motion.h2 key={Math.random()} variants={textReveal} className="text-2xl font-bold mb-2">
              {children}
            </motion.h2>
          );
        case "h3":
          return (
            <motion.h3 key={Math.random()} variants={textReveal} className="text-xl font-bold mb-2">
              {children}
            </motion.h3>
          );
        case "p":
          return (
            <motion.p key={Math.random()} variants={textReveal} className="mb-4">
              {children}
            </motion.p>
          );
        case "ul":
          return (
            <motion.ul key={Math.random()} variants={textReveal} className="list-disc pl-6 mb-4 space-y-2">
              {children}
            </motion.ul>
          );
        case "ol":
          return (
            <motion.ol key={Math.random()} variants={textReveal} className="list-decimal pl-6 mb-4 space-y-2">
              {children}
            </motion.ol>
          );
        case "li":
          return (
            <motion.li key={Math.random()} variants={textReveal}>
              {children}
            </motion.li>
          );
        default:
          return undefined;
      }
    },
  };
  return parse(clean, options as any);
};
